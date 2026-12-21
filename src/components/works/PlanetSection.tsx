import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PlanetHero, type PlanetHeroHandle, type OrbitFramePos } from '../PlanetHero';
import { PLANET_TAGS, PLANET_DECOR, type PlanetTag } from '../../data/planet-tags';
import { createPlanetTagsGL, type PlanetTagsGL, type TagSprite } from './planetTagsGL';
import { useT } from '../../lib/idioma';

/**
 * PlanetSection — el planeta como sección propia, con aire arriba y abajo para que
 * ninguna órbita pase por debajo del hero.
 *
 * Alrededor giran las etiquetas (planet-tags.ts): formas animadas pintadas en un solo
 * lienzo WebGL por encima del globo (planetTagsGL.ts), con el nombre y el clic en el DOM
 * (PlanetHero). Lo que pasa por detrás se recorta con el disco del globo.
 *
 * Las órbitas no están dibujadas enteras: detrás de cada etiqueta queda un rastro
 * punteado sobre su elipse real, que se va desvaneciendo. Los puntos están fijos en
 * la órbita (la etiqueta los va dejando) y arrancan a unos px de su borde. El satélite de
 * Diseño, en vez de puntos, deja manchas de pintura. Cada tanto un cometa cruza por
 * detrás. Un solo rAF: el de PlanetHero.
 */

const INK = '25, 21, 16';
const N_ITEMS = PLANET_TAGS.length;
/* órbitas con rastro: las etiquetas y, después, los objetos decorativos (mismo orden que PlanetHero) */
const ORBITS = [...PLANET_TAGS, ...PLANET_DECOR].map((t) => t.orbit);
const N_TRAILS = ORBITS.length;

/* rastro punteado */
const TRAIL_SPAN = 0.3 * Math.PI * 2; // 108°
const DOT_STEP_PX = 9; // separación entre puntos sobre la órbita
const DOT_SIZE = 2.4; // diámetro del punto
const TRAIL_ALPHA = 0.5;
const HEAD_GAP = 9; // px libres entre el borde de la forma y el primer punto
const BUCKETS = 8; // tramos de opacidad, del más viejo al más nuevo

/* manchas del satélite */
const SAT = PLANET_TAGS.findIndex((t) => t.shape === 'satellite');
const STAINS = 11;
const STAIN_STEP = 0.25; // rad entre manchas: una cada 1,9 s
const STAIN_LIFE = STAINS * STAIN_STEP;
const noise = (n: number, k: number) => {
  const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* punto de una órbita en el ángulo t (misma cuenta que projectOrbit), en px de pantalla */
const orbitPoint = (o: PlanetTag['orbit'], t: number, R: number, hx: number) => {
  const r = o.radiusMultiplier * R;
  const x0 = r * Math.cos(t);
  const y0 = r * Math.sin(t);
  const y1 = y0 * Math.cos(o.tiltX);
  const z = -y0 * Math.sin(o.tiltX);
  const cz = Math.cos(o.tiltZ);
  const sz = Math.sin(o.tiltZ);
  return { x: (x0 * cz - y1 * sz) * hx, y: -(x0 * sz + y1 * cz), z };
};

/* el punto más alto de las órbitas, en radios: cuánto tiene que sobresalir el lienzo */
const REACH_Y = Math.max(
  ...PLANET_TAGS.map(({ orbit: o }) => o.radiusMultiplier * Math.hypot(Math.sin(o.tiltZ), Math.cos(o.tiltX) * Math.cos(o.tiltZ)))
);

/* cometa: recorridos en radios del planeta (x a la derecha, y hacia abajo) */
// (el contenedor del planeta recorta a ±1.85 radios en desktop: el cometa nace y
//  muere adentro, con un fundido, en vez de entrar cortado por el borde)
const COMET_PATHS = [
  { from: [-1.8, -1.2], to: [1.8, 0.1] },
  { from: [1.8, -0.95], to: [-1.8, 0.4] },
  { from: [-1.75, 1.15], to: [1.75, -0.3] },
];
const COMET_MS = 1300;
const COMET_GAP = () => 9000 + Math.random() * 7000;

/* Blanco del hero → papel en una sola curva (easeOutCubic muestreada; sin escalones). */
const HERO_FADE = `linear-gradient(to bottom, ${[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
  .map((t) => `rgba(255,255,255,${(1 - (1 - (1 - t) ** 3)).toFixed(3)}) ${(t * 100).toFixed(0)}%`)
  .join(', ')})`;

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Layer = 0 | 1; // 0 = detrás del globo, 1 = delante

export const PlanetSection: React.FC = () => {
  const t = useT();
  const heroRef = useRef<PlanetHeroHandle>(null);
  const [reduced] = useState(prefersReduced);

  // tamaño del contenedor del planeta: las capas centran su origen ahí
  const [box, setBox] = useState({ w: 0, h: 0, pad: 0 });
  const boxRef = useRef(box);
  boxRef.current = box;
  const padRef = useRef(0);
  padRef.current = box.pad; // lo que el lienzo de las formas sobresale arriba y abajo

  // formas
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<PlanetTagsGL | null>(null);
  const [flat, setFlat] = useState(false); // sin WebGL2: bolas de color plano
  const lastPos = useRef<OrbitFramePos[] | null>(null);
  const sprites = useRef<TagSprite[]>(
    Array.from({ length: N_ITEMS + STAINS }, (_, i) => ({
      shape: PLANET_TAGS[i]?.shape ?? 'stain',
      x: 0, y: 0, size: 0, alpha: 0, z: 0, hover: 0, aux: 0, seed: 0, lookX: 0, lookY: 0,
      time: i * 1.7 + 0.9, // cada una arranca en otro punto de su ciclo
    }))
  );
  const clock = useRef({ t: 0, last: 0 });
  // hacia dónde mira el ojo: el cursor o, si no hay, un punto que cambia cada tanto
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const gaze = useRef({ x: 0, y: 0 });

  // rastros: grupo por [item][layer] (lleva el parallax) y trazos por [item][bucket][layer]
  const groupRefs = useRef<(SVGGElement | null)[]>([]);
  const trailRefs = useRef<(SVGPathElement | null)[]>([]);
  // último punto más nuevo dibujado por objeto (solo se rearma cuando cambia)
  const lastDot = useRef<number[]>(Array(N_TRAILS).fill(NaN));
  const lastPara = useRef<string[]>(Array(N_TRAILS).fill(''));
  // diámetro en reposo de cada objeto (para dejar libre su borde)
  const sizes = useRef<number[]>(Array(N_TRAILS).fill(0));
  const dirty = useRef(true);

  // cometa
  const cometLine = useRef<SVGLineElement>(null);
  const cometHead = useRef<SVGCircleElement>(null);
  const cometGrad = useRef<SVGLinearGradientElement>(null);
  const comet = useRef({ start: 0, next: 0, path: 0 });

  /* las formas, en la posición que PlanetHero acaba de calcular */
  const paint = useCallback(
    (pos: OrbitFramePos[], now: number, R: number) => {
      const gl = glRef.current;
      const { w, h } = boxRef.current;
      const cv = canvasRef.current;
      if (!gl || !w || !cv) return;
      const dt = clock.current.last ? Math.min(0.05, (now - clock.current.last) / 1000) : 0;
      clock.current.last = now;
      if (!reduced) clock.current.t += dt;
      const cx = w / 2;
      const cy = h / 2 + padRef.current;
      const list = sprites.current;

      for (let i = 0; i < N_ITEMS; i++) {
        const p = pos[i];
        const s = list[i];
        s.x = cx + p.x;
        s.y = cy + p.y;
        s.z = p.zNorm;
        s.size = sizes.current[i] * p.scale * p.grow;
        s.alpha = p.opacity;
        s.hover = p.hover;
        if (!reduced) s.time += dt * (1 + 0.9 * p.hover); // con hover se acelera, sin saltos
        if (s.shape === 'eye') {
          const m = pointer.current;
          const step = Math.floor(clock.current.t / 1.7);
          let tx = (noise(step, 1) - 0.5) * 1.7;
          let ty = (noise(step, 2) - 0.5) * 1.3;
          if (m) {
            const dx = m.x - s.x;
            const dy = s.y - m.y;
            const d = Math.hypot(dx, dy) || 1;
            const k = Math.min(1, d / 170) / d;
            tx = dx * k;
            ty = dy * k;
          }
          const ease = reduced ? 0 : 1 - Math.exp(-dt / 0.07);
          gaze.current.x += (tx - gaze.current.x) * ease;
          gaze.current.y += (ty - gaze.current.y) * ease;
          s.lookX = gaze.current.x;
          s.lookY = gaze.current.y;
        }
      }

      // el satélite apunta hacia donde va y junta la gota de la próxima mancha
      let count = N_ITEMS;
      const p = pos[SAT];
      const o = PLANET_TAGS[SAT].orbit;
      const dir = o.direction >= 0 ? 1 : -1;
      const turn = (dir * p.angle) / STAIN_STEP;
      const newest = Math.floor(turn);
      const a = orbitPoint(o, p.angle, R, p.hx);
      const b = orbitPoint(o, p.angle + dir * 0.02, R, p.hx);
      const sat = list[SAT];
      const head = Math.atan2(a.y - b.y, b.x - a.x);
      sat.aux = reduced ? -0.4 : 0.5 * Math.sin(head); // se inclina con el rumbo, sin darse vuelta
      sat.lookX = turn - newest;
      sat.seed = newest + 1;
      if (!reduced) {
        for (let k = 0; k < STAINS; k++) {
          const id = newest - k;
          const t = dir * id * STAIN_STEP;
          const since = dir * (p.angle - t); // rad desde que cayó
          const age = since / STAIN_LIFE;
          if (age < 0 || age > 1) continue;
          const q = orbitPoint(o, t, R, p.hx);
          const z = q.z / (o.radiusMultiplier * R);
          const s = list[count++];
          s.shape = 'stain';
          s.x = cx + q.x + p.paraX;
          s.y = cy + q.y + p.paraY + sizes.current[SAT] * 0.36; // donde colgaba la gota
          s.z = z - 0.02;
          // cae y se estira de golpe (nunca desde cero), después queda
          const pop = 1 - Math.pow(1 - Math.min(1, since / 0.07), 3);
          s.size = sizes.current[SAT] * (0.3 + 0.26 * noise(id, 5)) * (1 + 0.2 * z) * (0.55 + 0.45 * pop);
          s.alpha = Math.min(1, since / 0.02) * (z < 0 ? 1 + 0.3 * z : 1);
          s.aux = age;
          s.seed = id;
          s.time = 0;
          s.hover = 0;
        }
      }
      gl.draw(list, count, { x: cx, y: cy, r: R }, clock.current.t);
    },
    [reduced]
  );

  const onOrbitFrame = useCallback((pos: OrbitFramePos[]) => {
    const now = performance.now();
    const R = heroRef.current?.getPlanetMetrics().radius ?? 0;
    if (!R) return;
    lastPos.current = pos;
    paint(pos, now, R);
    if (reduced) return; // sin rastros ni cometa
    const force = dirty.current;
    dirty.current = false;

    // 1. rastros punteados
    const segs: string[] = Array(BUCKETS * 2);
    for (let i = 0; i < N_TRAILS; i++) {
      if (i === SAT) continue; // deja manchas, no puntos
      const p = pos[i];
      const o = ORBITS[i];

      // el parallax del cursor mueve el rastro junto con su objeto
      const para = `translate(${p.paraX.toFixed(1)} ${p.paraY.toFixed(1)})`;
      if (para !== lastPara.current[i]) {
        lastPara.current[i] = para;
        groupRefs.current[i * 2]?.setAttribute('transform', para);
        groupRefs.current[i * 2 + 1]?.setAttribute('transform', para);
      }

      // los puntos están en ángulos fijos de la órbita: se rearma solo al pasar al siguiente
      const step = DOT_STEP_PX / (o.radiusMultiplier * R);
      const dir = o.direction >= 0 ? 1 : -1;
      const newest = dir > 0 ? Math.floor(p.angle / step) : Math.ceil(p.angle / step);
      if (!force && newest === lastDot.current[i]) continue;
      lastDot.current[i] = newest;

      for (let s = 0; s < segs.length; s++) segs[s] = '';
      const span = TRAIL_SPAN;
      const n = Math.floor(span / step);
      // centro del objeto sin parallax y radio libre alrededor
      const ox = p.x - p.paraX;
      const oy = p.y - p.paraY;
      const free = (sizes.current[i] * p.scale) / 2 + HEAD_GAP;
      const free2 = free * free;
      for (let s = 0; s <= n; s++) {
        const t = (newest - dir * s) * step;
        const age = Math.abs(p.angle - t) / span; // 0 = recién dejado, 1 = el más viejo
        if (age > 1) break;
        const q = orbitPoint(o, t, R, p.hx);
        const dx = q.x - ox;
        const dy = q.y - oy;
        if (dx * dx + dy * dy < free2) continue;
        const b = Math.min(BUCKETS - 1, Math.floor((1 - age) * BUCKETS));
        const layer: Layer = q.z >= 0 ? 1 : 0;
        segs[b * 2 + layer] += `M${q.x.toFixed(1)} ${q.y.toFixed(1)}h0`;
      }
      for (let b = 0; b < BUCKETS; b++) {
        const base = (i * BUCKETS + b) * 2;
        trailRefs.current[base]?.setAttribute('d', segs[b * 2]);
        trailRefs.current[base + 1]?.setAttribute('d', segs[b * 2 + 1]);
      }
    }

    // 2. cometa: cruza por detrás del globo cada 9–16 s
    const line = cometLine.current;
    const dot = cometHead.current;
    const grad = cometGrad.current;
    if (!line || !dot || !grad) return;
    const c = comet.current;
    if (!c.next) c.next = now + 3500;
    if (!c.start && now >= c.next) {
      c.start = now;
      c.path = (c.path + 1) % COMET_PATHS.length;
    }
    if (!c.start) return;
    const t = (now - c.start) / COMET_MS;
    if (t >= 1) {
      c.start = 0;
      c.next = now + COMET_GAP();
      line.setAttribute('opacity', '0');
      dot.setAttribute('opacity', '0');
      return;
    }
    const { from, to } = COMET_PATHS[c.path];
    const x = (from[0] + (to[0] - from[0]) * t) * R;
    const y = (from[1] + (to[1] - from[1]) * t) * R;
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const m = Math.hypot(dx, dy);
    const tail = 0.7 * R;
    const tx = x - (dx / m) * tail;
    const ty = y - (dy / m) * tail;
    const op = Math.min(1, t / 0.12, (1 - t) / 0.25).toFixed(2);
    line.setAttribute('x1', tx.toFixed(1));
    line.setAttribute('y1', ty.toFixed(1));
    line.setAttribute('x2', x.toFixed(1));
    line.setAttribute('y2', y.toFixed(1));
    grad.setAttribute('x1', tx.toFixed(1));
    grad.setAttribute('y1', ty.toFixed(1));
    grad.setAttribute('x2', x.toFixed(1));
    grad.setAttribute('y2', y.toFixed(1));
    line.setAttribute('opacity', op);
    dot.setAttribute('cx', x.toFixed(1));
    dot.setAttribute('cy', y.toFixed(1));
    dot.setAttribute('opacity', op);
  }, [paint, reduced]);

  // tamaño del contenedor del planeta (las capas viven adentro) y de cada objeto
  const measure = useCallback(() => {
    const el = document.querySelector<HTMLElement>('[data-section="planet"] [data-planet-canvas-wrap]');
    if (!el) return;
    // offsetWidth no incluye la escala de profundidad: esa se aplica en cada cuadro
    el.querySelectorAll<HTMLElement>('[data-tag-shape]').forEach((it, i) => {
      sizes.current[i] = it.offsetWidth;
    });
    el.querySelectorAll<HTMLElement>('[data-decor]').forEach((it, i) => {
      sizes.current[N_ITEMS + i] = it.offsetWidth;
    });
    dirty.current = true;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const R = heroRef.current?.getPlanetMetrics().radius ?? 0;
    const size = Math.max(0, ...sizes.current.slice(0, N_ITEMS));
    const pad = Math.max(0, Math.ceil(REACH_Y * R + size * 1.35 - h / 2));
    const b = boxRef.current;
    if (w !== b.w || h !== b.h || pad !== b.pad) setBox({ w, h, pad });
  }, []);

  useEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const el = document.querySelector<HTMLElement>('[data-section="planet"] [data-planet-canvas-wrap]');
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    });
    if (el) ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [measure]);

  // al re-renderizar las capas, los trazos nuevos arrancan vacíos: rearmar todo
  useEffect(() => {
    dirty.current = true;
  }, [box]);

  // el lienzo de las formas
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const repaint = () => {
      const R = heroRef.current?.getPlanetMetrics().radius ?? 0;
      if (lastPos.current && R) paint(lastPos.current, performance.now(), R);
    };
    const gl = createPlanetTagsGL(cv, repaint);
    if (!gl) {
      setFlat(true);
      return;
    }
    glRef.current = gl;
    gl.resize(boxRef.current.w, boxRef.current.h + boxRef.current.pad * 2);
    // quieto (reduced-motion) no hay cuadros: se vuelve a pintar cuando terminan de compilar
    let timer = 0;
    const wait = () => {
      const done = gl.ready();
      repaint();
      if (!done) timer = window.setTimeout(wait, 60);
    };
    if (reduced) wait();
    return () => {
      window.clearTimeout(timer);
      glRef.current = null;
      gl.destroy();
    };
  }, [paint, reduced]);

  useEffect(() => {
    if (!glRef.current || !box.w) return;
    glRef.current.resize(box.w, box.h + box.pad * 2);
    const R = heroRef.current?.getPlanetMetrics().radius ?? 0;
    if (lastPos.current && R) paint(lastPos.current, performance.now(), R);
  }, [box, paint]);

  // el cursor, para el ojo (solo mouse; en el teléfono mira solo)
  useEffect(() => {
    if (reduced) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !canvasRef.current) return;
      const r = canvasRef.current.getBoundingClientRect();
      pointer.current = e.clientY > r.top && e.clientY < r.bottom ? { x: e.clientX - r.left, y: e.clientY - r.top } : null;
    };
    const leave = () => {
      pointer.current = null;
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [reduced]);

  const center = `translate(${(box.w / 2).toFixed(1)} ${(box.h / 2).toFixed(1)})`;

  const trails = (layer: Layer) =>
    Array.from({ length: N_TRAILS }, (_, i) => (
      <g
        key={`g-${i}`}
        ref={(el) => {
          groupRefs.current[i * 2 + layer] = el;
        }}
      >
        {Array.from({ length: BUCKETS }, (_, b) => {
          const a = ((b + 1) / BUCKETS) ** 1.3;
          return (
            <path
              key={`t-${b}`}
              ref={(el) => {
                trailRefs.current[(i * BUCKETS + b) * 2 + layer] = el;
              }}
              fill="none"
              stroke={`rgba(${INK}, ${(TRAIL_ALPHA * a).toFixed(3)})`}
              strokeWidth={(DOT_SIZE * (0.7 + 0.3 * a)).toFixed(2)}
              strokeLinecap="round"
            />
          );
        })}
      </g>
    ));

  const under =
    !reduced && box.w > 0 ? (
      <svg className="absolute inset-0" width={box.w} height={box.h} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient ref={cometGrad} id="planet-comet" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#191510" stopOpacity="0" />
            <stop offset="1" stopColor="#191510" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        <g transform={center}>
          <line ref={cometLine} stroke="url(#planet-comet)" strokeWidth="1.8" strokeLinecap="round" opacity="0" />
          <circle ref={cometHead} r="2.8" fill="#191510" opacity="0" />
          {trails(0)}
        </g>
      </svg>
    ) : null;

  const over = (
    <>
      {!reduced && box.w > 0 && (
        <svg className="absolute inset-0" width={box.w} height={box.h} style={{ overflow: 'visible' }}>
          <g transform={center}>{trails(1)}</g>
        </svg>
      )}
      <canvas ref={canvasRef} className="absolute left-0 max-w-none" style={{ top: -box.pad, width: box.w, height: box.h + box.pad * 2 }} />
    </>
  );

  return (
    <section
      data-section="planet"
      aria-label={t('Presentación interactiva del portafolio', 'Interactive portfolio presentation')}
      className="relative w-full overflow-visible pt-[128px] pb-[24px] sm:pt-[200px] sm:pb-[56px] lg:pt-[250px] lg:pb-[96px]"
      style={{
        isolation: 'isolate',
        zIndex: 'var(--z-planet, 10)',
      }}
    >
      {/* Neutraliza los márgenes verticales del wrapper interno de PlanetHero (mt-6/sm:mt-8/md:mt-4/lg:mt-10)
          para controlar el aire hero→globo desde aquí, vía data-attribute estable */}
      <style>{`[data-section="planet"] [data-planet-canvas-wrap] { margin-top: 0; }`}</style>

      {/* 1. Transición hero→papel: el blanco del hero continúa y se disuelve sobre el papel de la
          página (el mismo cuadriculado de todo /works; las misceláneas flotan entre los dos) */}
      <div
        aria-hidden="true"
        data-hero-fade=""
        className="absolute inset-x-0 top-0 pointer-events-none select-none h-[22svh] sm:h-[34svh]"
        style={{ background: HERO_FADE, zIndex: 0 }}
      />

      {/* 1b. Papel→piso: el cuadriculado se apaga antes de CREATIVE, que arranca en papel liso */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 pointer-events-none select-none h-[120px] sm:h-[200px]"
        style={{ background: 'linear-gradient(to bottom, rgba(242, 239, 230, 0), #f2efe6)', zIndex: 0 }}
      />

      {/* 2. Planeta (el globo no se toca) */}
      <div
        className="relative w-full max-w-[1280px] mx-auto px-2 sm:px-4 overflow-visible"
        style={{ isolation: 'isolate', zIndex: 'var(--z-planet, 10)' }}
      >
        {/* halo suave detrás del globo, centrado en el contenedor del planeta (sin su margen inferior) */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[calc(50%-40px)] md:top-[calc(50%-56px)] -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none rounded-full w-[97vw] h-[97vw] sm:w-[68.5vw] sm:h-[68.5vw] xl:w-[910px] xl:h-[910px]"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.72) 0%, rgba(254, 251, 240, 0.42) 42%, rgba(239, 236, 225, 0) 72%)',
            zIndex: 0,
          }}
        />
        <PlanetHero ref={heroRef} onOrbitFrame={onOrbitFrame} under={under} over={over} flat={flat} />
      </div>
    </section>
  );
};
