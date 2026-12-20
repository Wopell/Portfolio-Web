import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/gsap';
import { whenScrollRests } from '../../lib/scrollRest';

/** cada cuánto cambia el fotograma: mirando la página, y con el mouse encima */
const CALM_MS = 2600;
const HOVER_MS = 900;

/**
 * Los otros momentos de una pieza, uno tras otro y fundidos sobre su portada. Va adentro del
 * marco de la imagen, después de la portada. Las imágenes se piden recién cuando la pieza está
 * en pantalla y el scroll descansa (scrollRest.ts), y solo corren mientras se ve. Con el mouse
 * encima van más rápido. Con reduced-motion queda la portada.
 */
export const Frames: React.FC<{ frames: string[]; offset?: number }> = ({ frames, offset = 0 }) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    const box = root?.parentElement;
    if (!root || !box || !frames.length || prefersReducedMotion()) return;
    const imgs = [...root.querySelectorAll('img')];
    const owner = box.closest('button') ?? box;
    let ready: HTMLImageElement[] | null = null;
    let now = 0; // 0 = la portada
    let timer = 0;
    let visible = false;
    let hover = false;
    let gone = false;
    let cancel = () => {};

    const step = () => {
      if (!visible || !ready?.length) return;
      now = (now + 1) % (ready.length + 1);
      // cada una tapa a la anterior; al volver a la portada se van todas
      ready.forEach((img, i) => img.classList.toggle('is-on', i < now));
      timer = window.setTimeout(step, hover ? HOVER_MS : CALM_MS);
    };
    const play = (wait: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(step, wait);
    };
    const load = async () => {
      if (!ready) {
        const done = await Promise.all(
          imgs.map((img) => {
            img.src = img.dataset.src ?? '';
            return img.decode().then(
              () => img,
              () => null // la que no carga se saltea
            );
          })
        );
        if (gone) return;
        ready = done.filter((img): img is HTMLImageElement => Boolean(img));
      }
      // desfasadas: que no cambien todas las tarjetas a la vez
      if (visible) play(hover ? 200 : CALM_MS * (0.5 + (offset % 3) / 3));
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        cancel();
        window.clearTimeout(timer);
        if (visible) cancel = whenScrollRests(load);
      },
      { threshold: 0.35 }
    );
    io.observe(box);
    const enter = (e: Event) => {
      if ((e as PointerEvent).pointerType !== 'mouse') return;
      hover = true;
      if (ready) play(150);
    };
    const leave = () => {
      if (!hover) return;
      hover = false;
      if (ready && visible) play(CALM_MS);
    };
    owner.addEventListener('pointerenter', enter);
    owner.addEventListener('pointerleave', leave);
    return () => {
      gone = true;
      cancel();
      window.clearTimeout(timer);
      io.disconnect();
      owner.removeEventListener('pointerenter', enter);
      owner.removeEventListener('pointerleave', leave);
    };
  }, [frames, offset]);

  if (!frames.length) return null;
  return (
    <span ref={ref} className="frames" aria-hidden="true">
      {frames.map((src) => (
        <img key={src} data-src={src} alt="" decoding="async" draggable={false} />
      ))}
    </span>
  );
};
