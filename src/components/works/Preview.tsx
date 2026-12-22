import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/gsap';
import { whenScrollRests } from '../../lib/scrollRest';
import { Frames } from './Frames';
import './preview.css';

/* se pide recién cuando la pieza está en pantalla y el scroll descansa (scrollRest.ts), y solo
   corre mientras se ve. Hasta que arranca, y con reduced-motion, queda la portada */
const Clip: React.FC<{ src: string; onFail: () => void }> = ({ src, onFail }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || prefersReducedMotion()) return;
    let visible = false;
    let cancel = () => {};
    const play = () => {
      if (!v.src) v.src = src;
      v.play().then(
        () => v.classList.add('is-on'),
        // si se pausó antes de arrancar no es un error: vuelve a intentar al volver a verse
        () => visible && v.paused && onFail()
      );
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        cancel();
        if (visible) cancel = whenScrollRests(play);
        else v.pause();
      },
      { threshold: 0.35 }
    );
    io.observe(v);
    // al cambiar de app, el teléfono pausa el video: retoma al volver
    const onBack = () => visible && !document.hidden && v.paused && play();
    document.addEventListener('visibilitychange', onBack);
    return () => {
      visible = false;
      cancel();
      io.disconnect();
      document.removeEventListener('visibilitychange', onBack);
      v.pause();
      v.removeAttribute('src');
      v.load(); // suelta el decodificador
    };
  }, [src, onFail]);

  return <video ref={ref} className="clip" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
};

/**
 * Lo que se mueve sobre la portada de una pieza: un clip corto y sin audio de su video
 * (scripts/clip.mjs). Las que no tienen clip, o si el navegador no lo deja arrancar (ahorro de
 * batería), pasan sus momentos. Va adentro del marco de la imagen, después de la portada.
 */
export const Preview: React.FC<{ clip?: string; frames: string[]; offset?: number }> = ({ clip, frames, offset }) => {
  const [failed, setFailed] = useState(false);
  const fail = useRef(() => setFailed(true)).current;
  return clip && !failed ? <Clip src={clip} onFail={fail} /> : <Frames frames={frames} offset={offset} />;
};
