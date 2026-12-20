import React, { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

/**
 * FloatingMarks — las misceláneas del papel (+, ×, asteriscos, puntos) flotando por todo
 * /works. Derivan y giran muy lento, cada una a su profundidad: al bajar, las de cerca se
 * corren más que las de lejos. Cada tanto, de a una:
 *   +   se abre en una estrella de cuatro puntas y vuelve
 *   ✳   estira cuatro brazos y encoge los otros cuatro
 *   •   se abre en un aro · los pares de puntos giran uno alrededor del otro
 *
 * Son fondo: un lienzo fijo entre el papel y el contenido. Sobre el blanco del hero (opaco)
 * las pinta un segundo lienzo, recortado a esa zona. Viven en los espacios vacíos: cerca de
 * un texto o de una pieza (KEEP_OUT) se desvanecen.
 * Antes del piso del agujero negro se desvanecen y vuelven con la galería.
 * Con reduced-motion quedan quietas, pegadas a la página.
 */

const INK = '#191510';
const TAU = Math.PI * 2;
const PAD = 40; // px fuera de la pantalla antes de volver a entrar por el otro lado
const MAX = 26;
const AREA = 88000; // px² de pantalla por miscelánea
const KEEP_OUT = '[aria-label="Hero"] h1, [aria-label="Hero"] p, [aria-label="Hero"] span, .hub-card, .hub__chip, .foot__label, .foot__bar';
const CLEAR = 34; // px libres alrededor, con el fundido

type Kind = 'plus' | 'x' | 'star' | 'pair' | 'dot';
const ORDER: Kind[] = ['plus', 'x', 'plus', 'star', 'pair', 'plus', 'x', 'dot', 'plus', 'star', 'x', 'plus', 'pair'];

/* serie de Halton: reparte sin amontonar y da siempre lo mismo */
const halton = (i: number, base: number) => {
  let f = 1;
  let r = 0;
  for (let n = i; n > 0; n = Math.floor(n / base)) {
    f /= base;
    r += f * (n % base);
  }
  return r;
};

const MARKS = Array.from({ length: MAX }, (_, i) => {
  const near = halton(i + 1, 5); // 0 = lejos, 1 = cerca
  const a = halton(i + 1, 7) * TAU;
  const speed = 4 + 7 * near; // px/s
  return {
    kind: ORDER[i % ORDER.length],
    x: halton(i + 1, 2),
    y: halton(i + 1, 3),
    size: 5 + 4.5 * near, // medio largo, px
    alpha: 0.26 + 0.2 * near,
    follow: 0.25 + 0.5 * near, // cuánto acompaña al scroll
    vx: Math.cos(a) * speed,
    vy: Math.sin(a) * speed * 0.6,
    sway: 10 + 14 * halton(i + 1, 11),
    swayT: 17 + 13 * halton(i + 1, 13), // s
    rot: halton(i + 1, 17) * TAU,
    spin: (i % 2 ? -1 : 1) * (TAU / (50 + 45 * halton(i + 1, 19))), // una vuelta cada 50–95 s
    phase: halton(i + 1, 23) * 30,
    every: 17 + 12 * halton(i + 1, 29), // s entre un cambio de forma y el siguiente
  };
});
type Mark = (typeof MARKS)[number];

const BLOOM = 7; // s que tarda en abrirse y cerrarse
const wrap = (v: number, n: number) => ((v % n) + n) % n;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* dibuja una miscelánea en (0,0); k = cuánto está abierta, 0..1 */
const drawMark = (c: CanvasRenderingContext2D, m: Mark, k: number) => {
  const s = m.size;
  c.lineWidth = 1.2;
  c.beginPath();
  if (m.kind === 'plus') {
    const L = s * (1 + 0.5 * k);
    const q = L * 0.22 * k; // cintura de la estrella: en 0 es un + de líneas
    for (let i = 0; i < 4; i++) {
      // de una punta a la otra, en curva hacia adentro
      const [cx, sx] = [[1, 0], [0, 1], [-1, 0], [0, -1]][i];
      const p = (u: number, v: number): [number, number] => [u * cx - v * sx, u * sx + v * cx];
      if (i === 0) c.moveTo(...p(L, 0));
      c.quadraticCurveTo(...p(q + (L - q) * 0.15, q * 0.25), ...p(q, q));
      c.quadraticCurveTo(...p(q * 0.25, q + (L - q) * 0.15), ...p(0, L));
    }
    c.closePath();
    c.lineWidth = 1.2 - 0.6 * k;
    c.fill();
    c.stroke();
  } else if (m.kind === 'x') {
    const d = s * 0.8;
    c.moveTo(-d, 0);
    c.lineTo(d, 0);
    c.moveTo(0, -d);
    c.lineTo(0, d);
    c.stroke();
  } else if (m.kind === 'star') {
    for (let i = 0; i < 8; i++) {
      const r = s * (i % 2 ? 1 - 0.55 * k : 1 + 0.35 * k);
      const a = (i * TAU) / 8;
      c.moveTo(0, 0);
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.stroke();
  } else if (m.kind === 'pair') {
    const d = s * 0.75;
    c.arc(-d, 0, 2, 0, TAU);
    c.moveTo(d + 2, 0);
    c.arc(d, 0, 2, 0, TAU);
    c.fill();
  } else {
    const R = 2 + (s - 2) * k;
    const thick = R - (R - 1.2) * smooth(0, 0.35, k); // de punto lleno a aro
    c.lineWidth = thick;
    c.arc(0, 0, R - thick / 2, 0, TAU);
    c.stroke();
  }
};

export const FloatingMarks: React.FC = () => {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    const cb = back?.getContext('2d');
    const cf = front?.getContext('2d');
    if (!back || !front || !cb || !cf) return;
    const still = prefersReducedMotion();
    let W = 0;
    let H = 0;
    let dpr = 1;
    let n = 0;
    let t = 0;

    /* dónde está cada cosa, en px de la página: lo que no hay que pisar, hasta dónde llega el
       blanco del hero y el piso del agujero negro. Se mide cada medio segundo, no por cuadro:
       preguntarle la posición al navegador justo después de mover el planeta lo obliga a
       rehacer la página en ese instante */
    let sy = window.scrollY;
    let boxes: { l: number; t: number; r: number; b: number }[] = [];
    let heroEnd = 0;
    let bh: { top: number; end: number } | null = null;
    let measured = -1;
    const measure = () => {
      sy = window.scrollY;
      // hasta dónde llega el blanco del hero (más abajo ya es casi transparente)
      const fade = document.querySelector('[data-hero-fade]')?.getBoundingClientRect();
      heroEnd = fade ? fade.top + sy + fade.height * 0.7 : 0;
      const hole = document.querySelector('.bh')?.getBoundingClientRect();
      bh = hole ? { top: hole.top + sy, end: hole.bottom + sy } : null;
      boxes = [...document.querySelectorAll(KEEP_OUT)].map((el) => {
        const r = el.getBoundingClientRect();
        return { l: r.left, t: r.top + sy, r: r.right, b: r.bottom + sy };
      });
      measured = t;
    };
    const free = (x: number, y: number) => {
      let a = 1;
      for (const b of boxes) {
        const dy = Math.max(b.t - y, y - b.b, 0);
        if (dy >= CLEAR) continue;
        const dx = Math.max(b.l - x, x - b.r, 0);
        if (dx < CLEAR) a = Math.min(a, smooth(8, CLEAR, Math.hypot(dx, dy)));
      }
      return a;
    };

    let heroShown = true;
    let blank = false; // ya está borrado y no hay nada que dibujar
    const draw = () => {
      if (still || measured < 0 || t - measured > 0.5) measure();
      const white = heroEnd - sy;
      const onHero = white > 0;
      if (onHero !== heroShown) {
        heroShown = onHero;
        front.style.display = onHero ? '' : 'none';
      }
      // el piso del agujero negro es papel opaco: se apagan antes de llegar a su borde
      const hole = bh ? bh.top - sy : 0;
      const back2 = bh ? smooth(0.5 * H, 0, bh.end - sy - H) : 1; // vuelven mientras sube la galería
      if (bh && hole < 12 - PAD && back2 === 0) {
        if (!blank) {
          cb.setTransform(dpr, 0, 0, dpr, 0, 0);
          cb.clearRect(0, 0, W, H);
        }
        blank = true;
        return;
      }
      blank = false;

      cb.setTransform(dpr, 0, 0, dpr, 0, 0);
      cb.clearRect(0, 0, W, H);
      if (onHero) {
        cf.setTransform(dpr, 0, 0, dpr, 0, 0);
        cf.clearRect(0, 0, W, H);
        cf.save();
        cf.beginPath();
        cf.rect(0, 0, W, white);
        cf.clip();
      }

      const enter = still ? 1 : smooth(0.4, 2, t); // al llegar, la pantalla es blanca: aparecen de a poco
      for (let i = 0; i < n; i++) {
        const m = MARKS[i];
        const w = (t / m.swayT) * TAU + m.phase;
        const x = wrap(m.x * (W + PAD * 2) + m.vx * t + (still ? 0 : Math.sin(w) * m.sway), W + PAD * 2) - PAD;
        const y = wrap(m.y * (H + PAD * 2) + m.vy * t + (still ? 0 : Math.cos(w * 0.8) * m.sway) - sy * (still ? 1 : m.follow), H + PAD * 2) - PAD;
        const u = still ? 1 : wrap(t + m.phase, m.every) / BLOOM;
        const k = u < 1 ? Math.sin(Math.PI * u) ** 2 : 0;
        let a = m.alpha * (1 + 0.7 * k) * enter;
        if (bh && y > hole - 70) a *= Math.max(1 - smooth(hole - 70, hole - 12, y), back2);
        if (a >= 0.01) a *= free(x, y + sy);
        if (a < 0.01) continue;
        const ext = m.size * 2;
        const paint = (c: CanvasRenderingContext2D) => {
          c.save();
          c.translate(x, y);
          c.rotate(m.rot + (m.kind === 'pair' ? 3 : 1) * m.spin * t);
          c.globalAlpha = a;
          drawMark(c, m, k);
          c.restore();
        };
        if (onHero && y - ext < white) paint(cf);
        if (y + ext > white) paint(cb);
      }
      if (onHero) cf.restore();
    };

    const resize = () => {
      W = back.clientWidth;
      H = back.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      n = Math.max(8, Math.min(MAX, Math.round((W * H) / AREA)));
      for (const [cv, c] of [[back, cb], [front, cf]] as const) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
        c.strokeStyle = INK;
        c.fillStyle = INK;
        c.lineCap = 'round';
        c.lineJoin = 'round';
      }
      measured = -1;
      draw();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(back);

    // un solo reloj con el resto de la página: el de GSAP (se frena con la pestaña oculta).
    // Se mueven a menos de 11 px/s: quietas en el scroll alcanza con 60 dibujos por segundo;
    // al scrollear se dibujan en cada cuadro, para que no tiemblen contra la página
    let drawnT = -1;
    let drawnY = -1;
    const tick = (_time: number, ms: number) => {
      t += Math.min(0.05, ms / 1000);
      if (sy === drawnY && t - drawnT < 0.0155) return;
      drawnT = t;
      drawnY = sy;
      draw();
    };
    const onScroll = () => {
      sy = window.scrollY;
      if (still) draw();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    if (!still) gsap.ticker.add(tick);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      gsap.ticker.remove(tick);
    };
  }, []);

  const cls = 'fixed left-0 top-0 w-full h-[100lvh] pointer-events-none select-none';
  return (
    <>
      <canvas ref={backRef} aria-hidden="true" data-marks="back" className={cls} style={{ zIndex: 0 }} />
      <canvas ref={frontRef} aria-hidden="true" data-marks="front" className={cls} style={{ zIndex: 'calc(var(--z-title, 50) + 1)' }} />
    </>
  );
};
