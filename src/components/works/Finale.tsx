import React, { useEffect, useRef, useState } from 'react';
import { CONTACT_EMAIL as EMAIL, WORKS, type Work } from '../../data/display-works';
import { useSmoothScrollY } from '../../lib/scrollSpring';
import { whenScrollRests } from '../../lib/scrollRest';
import { useT } from '../../lib/idioma';
import { workText } from '../../data/works-en';
import { createFinaleGL, type FinaleGL } from './finaleGL';
import './display.css';

/**
 * Placa de contacto — el único lugar de contacto, a pantalla completa, al final de la
 * página (el footer con los clientes va antes). Entra por transición, atada al
 * scroll: el papel cuadriculado se desarma en sus cuadritos (tinta → píxel con el
 * color de la pieza → la pieza) hasta que la placa queda entera; recién ahí entra el
 * bloque de contacto.
 * Detrás pasan las piezas, cada una en dos o tres momentos (finaleGL.ts): el mouse las
 * arrastra como un líquido, el scroll las ondula abajo y cada pieza entra en bloques.
 * El bloque: etiqueta, «Let’s work together» y una tarjeta por canal, en blanco y
 * negro sobre un vidrio oscuro (el mail se copia con un botón).
 * Con reduced-motion: sin transición ni efectos; el póster quieto y el bloque a la vista.
 */

const ICON = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const Instagram = () => (
  <svg viewBox="0 0 24 24" {...ICON}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);
const Telegram = () => (
  <svg viewBox="0 0 24 24" {...ICON}>
    <path d="M21 4 3 11.2l6.2 2.2L21 4l-8.6 11.6L17.5 20 21 4Z" />
    <path d="m9.2 13.4 1.4 5.6 1.8-3.4" />
  </svg>
);
const Mail = () => (
  <svg viewBox="0 0 24 24" {...ICON}>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <path d="m4 7.5 8 6 8-6" />
  </svg>
);
const Copy = () => (
  <svg className="card__ic card__ic--copy" viewBox="0 0 24 24" {...ICON}>
    <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
    <path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" />
  </svg>
);
const Check = () => (
  <svg className="card__ic card__ic--check" viewBox="0 0 24 24" {...ICON} strokeWidth={2.2}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

type Channel = { key: string; label: string; handle: string; href: string; icon: React.ReactNode };
const SOCIAL: Channel[] = [
  { key: 'instagram', label: 'Instagram', handle: '@wopell.art', href: 'https://www.instagram.com/wopell.art/', icon: <Instagram /> },
  { key: 'telegram', label: 'Telegram', handle: '@wopell', href: 'https://t.me/wopell', icon: <Telegram /> },
  { key: 'behance', label: 'Behance', handle: 'Tomy Powell', href: 'https://www.behance.net/tomypowell', icon: <span className="card__glyph card__glyph--be">Be</span> },
  { key: 'linkedin', label: 'LinkedIn', handle: 'Tomy Powell', href: 'https://www.linkedin.com/in/tomy-powell-383536273/', icon: <span className="card__glyph">in</span> },
];

/* piezas horizontales que pasan en la placa, en este orden: Naldo, Guinness, Footy, Dr. Lantos
   Lab, Shippo, Yoy y Adobe spec ads */
const PREFERRED = ['yt-UxOEqviCo44', 'yt-eyH965rOhs0', 'yt-UTt8S3hNtB4', 'yt-K6phtXPDcH8', 'be-250376521', 'yt-FRHJLqG003U', 'yt-tfRHVnwxeH4'];
/* cuánto queda cada momento antes de pasar al siguiente */
const SHOT_MS = 2000;
const CLIPS: Work[] = (() => {
  const wide = WORKS.filter((w) => w.ratio === '16/9' && w.frames.length > 0);
  const picked = PREFERRED.map((id) => wide.find((w) => w.id === id)).filter((w): w is Work => Boolean(w));
  return picked.length ? picked : wide.slice(0, 6);
})();

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SocialCard: React.FC<{ c: Channel }> = ({ c }) => (
  <li className={`card card--${c.key}`}>
    <a className="card__link" href={c.href} target="_blank" rel="noopener noreferrer">
      <span className="card__icon" aria-hidden="true">
        {c.icon}
      </span>
      <span className="card__text">
        <span className="card__name">{c.label}</span>
        <span className="card__handle">{c.handle}</span>
      </span>
    </a>
  </li>
);

export const Finale: React.FC = () => {
  const t = useT();
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<FinaleGL | null>(null);
  const revealRef = useRef(0);
  const [reduced] = useState(prefersReduced);
  const [noGL, setNoGL] = useState(false);
  const [near, setNear] = useState(false);
  const [now, setNow] = useState(0);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);
  const live = !reduced && !noGL && CLIPS.length > 0;
  const smoothY = useSmoothScrollY();

  // la entrada, atada al scroll: empieza apenas asoma la sección; el papel se
  // desarma en sus cuadritos hasta que la placa queda entera, y ahí entra el bloque.
  // El avance lo pone el resorte, como en CREATIVE. El recorrido se mide otra vez cada vez que
  // cambia el alto de la página: filtrar la acorta, y con la medida vieja la placa no llegaba
  // a armarse y el contacto no aparecía
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    let start = 0;
    let length = 1;
    const render = () => {
      const p = (smoothY.get() - start) / length;
      // se arma en el primer 70 % y el resto es un tramo quieto con el bloque a la vista
      revealRef.current = Math.max(0, Math.min(1, p / 0.7));
      fxRef.current?.reveal(revealRef.current);
      root.classList.toggle('is-full', p > 0.72);
    };
    const measure = () => {
      const box = root.getBoundingClientRect();
      start = box.top + window.scrollY - window.innerHeight; // asoma por abajo
      length = Math.max(1, box.height); // … hasta que su final toca el de la pantalla
      render();
    };
    measure();
    const off = smoothY.on('change', render);
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    return () => {
      off();
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [reduced, smoothY]);

  // las piezas y sus efectos
  useEffect(() => {
    if (!live) return;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || !near) return;
    let gone = false;
    let stop = () => {};
    createFinaleGL(canvas, root.closest('.paper-grid')).then((fx) => {
      if (gone) fx?.destroy();
      else if (fx) stop = run(fx, root, canvas);
      else setNoGL(true);
    });
    return () => {
      gone = true;
      stop();
    };
  }, [live, near]);

  /* las piezas sobre el lienzo, el mouse y el scroll; devuelve cómo apagarlo */
  const run = (fx: FinaleGL, root: HTMLElement, canvas: HTMLCanvasElement) => {
    fx.reveal(revealRef.current);
    fxRef.current = fx;

    // cada pieza, en sus momentos: portada, 1, 2…
    const shots = CLIPS.flatMap((w, clip) => [w.image, ...w.frames].map((src, n) => ({ src, clip, first: n === 0 })));
    // decode(): se descomprime fuera del hilo de la página. La que no carga se saltea
    const open = (n: number) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = shots[n].src;
      return img.decode().then(
        () => img,
        () => null
      );
    };
    let at = 0;
    let visible = false;
    let off = false;
    let timer = 0;
    let next: Promise<HTMLImageElement | null> | null = null;
    open(0).then((img) => img && !off && fx.setSource(img, false));
    const advance = async () => {
      const n = (at + 1) % shots.length;
      const img = await (next ?? open(n));
      if (off) return;
      at = n;
      next = null;
      if (img) {
        fx.setSource(img, shots[n].first); // una pieza nueva entra en bloques; sus momentos, en corte
        setNow(shots[n].clip);
      }
      schedule();
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (off || !visible || shots.length < 2) return;
      next ??= open((at + 1) % shots.length); // la siguiente se abre de antemano
      timer = window.setTimeout(advance, SHOT_MS);
    };
    // arranca cuando el scroll descansa; hasta entonces, la primera portada
    let cancelStart = () => {};

    // solo corre en pantalla
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          fx.start();
          cancelStart = whenScrollRests(() => schedule());
        } else {
          fx.stop();
          cancelStart();
          window.clearTimeout(timer);
        }
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(root);

    // mouse y lápiz por pointermove; el dedo por touchmove, que sigue llegando mientras
    // la página scrollea (pointermove se corta apenas el navegador toma el gesto)
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = canvas.getBoundingClientRect();
      fx.pointer(e.clientX - r.left, e.clientY - r.top);
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const r = canvas.getBoundingClientRect();
      fx.pointer(t.clientX - r.left, t.clientY - r.top, e.type === 'touchstart');
    };
    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('touchstart', onTouch, { passive: true });
    root.addEventListener('touchmove', onTouch, { passive: true });

    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (visible) fx.scroll(y - lastY);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const ro = new ResizeObserver(() => fx.resize());
    ro.observe(canvas);

    return () => {
      off = true;
      cancelStart();
      window.clearTimeout(timer);
      io.disconnect();
      ro.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('touchstart', onTouch);
      root.removeEventListener('touchmove', onTouch);
      window.removeEventListener('scroll', onScroll);
      fxRef.current = null;
      fx.destroy();
    };
  };

  // está al final de la página: sus imágenes y su lienzo se piden recién al acercarse
  // (dos pantallas antes), no al entrar a /works
  useEffect(() => {
    const root = rootRef.current;
    if (!root || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '200% 0px' });
    io.observe(root);
    return () => io.disconnect();
  }, [near]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const copyMail = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(EMAIL);
      ok = true;
    } catch {
      /* sin la API del portapapeles (permiso negado o navegador viejo): el método de
         siempre, con un campo temporal fuera de la vista */
      try {
        const ta = document.createElement('textarea');
        ta.value = EMAIL;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch {
        ok = false;
      }
    }
    if (!ok) return; // queda el link del mail, que abre el correo
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const clip = CLIPS[now];
  const onScreen = clip && workText(clip, t);

  return (
    <section ref={rootRef} className={`finale${reduced ? ' finale--still is-full' : ''}`} aria-labelledby="finale-title">
      <div className="finale__stage">
        <div className="finale__screen">
          {live ? (
            <canvas ref={canvasRef} className="finale__gl" aria-hidden="true" />
          ) : (
            clip && (
              <>
                <img className="finale__poster" src={clip.image} alt="" aria-hidden="true" decoding="async" loading="lazy" />
                <div className="finale__scan" aria-hidden="true" />
              </>
            )
          )}
        </div>

        <div className="finale__center">
          <div className="finale__panel">
            <p className="finale__kicker">
              <span className="finale__dot" aria-hidden="true" />
              {t('Mis redes & contacto directo', 'My socials & direct contact')}
            </p>
            <h2 id="finale-title" className="finale__title">
              Let’s work together
            </h2>
            <span className="finale__rule" aria-hidden="true" />
            <ul className="finale__cards">
              <SocialCard c={SOCIAL[0]} />
              <SocialCard c={SOCIAL[1]} />
              <li className={`card card--mail${copied ? ' is-copied' : ''}`}>
                <a className="card__link" href={`mailto:${EMAIL}`}>
                  <span className="card__icon" aria-hidden="true">
                    <Mail />
                  </span>
                  <span className="card__text">
                    <span className="card__name">Email</span>
                    {/* si no entra en una línea, parte después de la arroba */}
                    <span className="card__handle">
                      {EMAIL.split('@')[0]}@<wbr />
                      {EMAIL.split('@')[1]}
                    </span>
                  </span>
                </a>
                <button type="button" className="card__copy" onClick={copyMail} aria-label={t('Copiar el mail', 'Copy the email')}>
                  <Copy />
                  <Check />
                </button>
              </li>
              <SocialCard c={SOCIAL[2]} />
              <SocialCard c={SOCIAL[3]} />
            </ul>
            <p className="sr-only" aria-live="polite">
              {copied ? t('Mail copiado', 'Email copied') : ''}
            </p>
          </div>
        </div>

        {onScreen && (
          <p className="finale__now">
            <span>{t('En pantalla', 'On screen')}&nbsp;·</span>
            <span key={now} className="finale__clip">
              {[onScreen.client, onScreen.title].filter(Boolean).join(' — ')}
            </span>
          </p>
        )}
      </div>
    </section>
  );
};
