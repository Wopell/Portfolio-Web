import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { byKeyboard } from '../../lib/inputMode';
import { useNewWorks } from '../../lib/nuevos';
import { FILTERS, FILTER_EVENT, FilterId, WORKS, Work, inFilter, thumbOf } from '../../data/display-works';
import { workText } from '../../data/works-en';
import { useT } from '../../lib/idioma';
import { Preview } from './Preview';
import './hub.css';

/**
 * Trabajos — una galería masonry: las piezas a sangre, cada una en su formato
 * real (horizontal o vertical), casi sin interfaz. Cada tarjeta muestra su
 * portada y, cuando está en pantalla, un clip corto del video (o, si no tiene,
 * otros momentos de la pieza). Clic abre la ficha. Los filtros (y las etiquetas del planeta) recortan la galería.
 */

/* orden editorial: los trabajos de cliente primero, con las webs y las verticales repartidas */
const ORDER = [
  'yt-eyH965rOhs0', // Guinness
  'yt-fBP_11Tx5BM', // Naldo, vertical
  'yt-UTt8S3hNtB4', // Footy
  'web-xamwell',
  'yt-K6phtXPDcH8', // Dr. Lantos Lab
  'yt-iJnMDah4gwE', // Cremolatti, vertical
  'web-arkva',
  'yt-UxOEqviCo44', // Naldo
  'yt-xXTcseLZIIg', // Computadora Render
  'web-aura',
  'yt-FRHJLqG003U', // Yoy
  'yt-Ajsxla18QfI', // Balanz
  'be-250376521', // Shippo
  'yt-SpoDc1mFZ_U', // La Roche-Posay
  'yt-PCSUEZ2ZALM', // Parallax practice
  'web-reset',
  'yt-hiIoWgZtKWs', // Animation practices
  'yt-Sg0mR9xk6jI', // Elemento, vertical
  'yt-JukRP80BqFA', // Reel South
  'yt-ZXuLvEllf_Q', // Post Producción II
  'yt-tfRHVnwxeH4', // Adobe spec ads
  'web-dev',
  'yt--SEsXhdf4zc', // TP2 PostPro
  'ig-DZiYRjssxdb',
  'yt-qIRIAzxVIHM', // Stream overlay
];
/* un trabajo nuevo («- W») que todavía no está en la lista va primero; lo demás, al final */
const rank = (w: Work) => {
  const i = ORDER.indexOf(w.id);
  return i >= 0 ? i : w.origin === 'trabajo' ? -1 : ORDER.length;
};
const sorted = (works: Work[]) => [...works].sort((a, b) => rank(a) - rank(b) || (b.published ?? '').localeCompare(a.published ?? ''));

/* filtros: de dónde viene la pieza, y qué disciplina es */
const GROUPS = ['origin', 'craft'] as const;

/* entrada al filtrar: escalonado que se acorta (40 → 30 ms); después, juntas */
const STAGGER = [0, 40, 70, 100];
const ENTER_MS = 300; // lo que tarda en entrar la galería entera (100 + 200)

const hideBroken = (e: React.SyntheticEvent<HTMLElement>) => {
  e.currentTarget.style.visibility = 'hidden';
};

/* columnas según el ancho (igual que el CSS de .hub__grid) */
const colsFor = (w: number) => (w >= 1100 ? 3 : w >= 640 ? 2 : 1);
function useColumns() {
  const [cols, setCols] = useState(() => (typeof window === 'undefined' ? 3 : colsFor(window.innerWidth)));
  useEffect(() => {
    const on = () => setCols(colsFor(window.innerWidth));
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return cols;
}

/* masonry: cada pieza va a la columna más corta, en orden editorial (las
   primeras quedan arriba). El orden de Tab recorre una columna y después la otra */
function distribute(items: Work[], cols: number) {
  const columns: { work: Work; n: number }[][] = Array.from({ length: cols }, () => []);
  const heights = new Array(cols).fill(0);
  items.forEach((work, n) => {
    const c = heights.indexOf(Math.min(...heights));
    columns[c].push({ work, n });
    heights[c] += (work.ratio === '9/16' ? 16 / 9 : work.ratio === '1/1' ? 1 : 9 / 16) + 0.22; // + pie de la tarjeta
  });
  return columns;
}

const Card: React.FC<{ work: Work; n: number; onOpen: (w: Work) => void }> = ({ work, n, onOpen }) => {
  const t = useT();
  const { title, client } = workText(work, t);
  // datos incompletos: nunca un título vacío ni separadores huérfanos
  const name = [client, title].filter(Boolean).join(' — ');
  const thumbs = useMemo(() => work.frames.map(thumbOf), [work.frames]);
  return (
    <li style={{ '--d': `${STAGGER[Math.min(n, STAGGER.length - 1)]}ms` } as React.CSSProperties}>
      <button type="button" className="hub-card" aria-label={`${name}. ${t('Ver proyecto', 'View project')}`} onClick={() => onOpen(work)}>
        <span className="hub-card__media" style={{ aspectRatio: work.ratio }}>
          <img
            src={thumbOf(work.image)}
            srcSet={`${thumbOf(work.image)} 960w, ${work.image} 1600w`}
            sizes="(min-width: 1100px) 31vw, (min-width: 640px) 46vw, 92vw"
            alt=""
            loading="lazy"
            draggable={false}
            onError={hideBroken}
          />
          <Preview clip={work.clip} frames={thumbs} offset={n} />
        </span>
        {client && <span className="hub-card__client">{client}</span>}
        <span className="hub-card__title">{title}</span>
      </button>
    </li>
  );
};

interface WorksHubProps {
  onOpenWork: (work: Work) => void;
}

export const WorksHub: React.FC<WorksHubProps> = ({ onOpenWork }) => {
  const t = useT();
  const chipRefs = useRef(new Map<FilterId, HTMLButtonElement>());
  const [filter, setFilter] = useState<FilterId>('all');
  const filterRef = useRef<FilterId>('all');
  /* cuántas veces cambió el filtro (re-monta la grilla) y si esta vez entra animada: no al
     cargar, ni con teclado, ni si se cambia otra vez antes de que termine de entrar (volver
     a empezar de cero la dejaba en blanco con cada clic) */
  const [swap, setSwap] = useState({ n: 0, enter: false });
  const lastSwap = useRef(-Infinity);
  const cols = useColumns();
  const fresh = useNewWorks();

  const all = useMemo(() => sorted([...fresh.filter((f) => !WORKS.some((w) => w.id === f.id)), ...WORKS]), [fresh]);
  const visible = useMemo(() => all.filter((w) => inFilter(w, filter)), [all, filter]);
  const columns = useMemo(() => distribute(visible, cols), [visible, cols]);

  const applyFilter = useCallback((id: FilterId) => {
    if (id !== filterRef.current) {
      const now = performance.now();
      const enter = !byKeyboard() && now - lastSwap.current > ENTER_MS;
      lastSwap.current = now;
      setSwap((s) => ({ n: s.n + 1, enter }));
    }
    filterRef.current = id;
    setFilter(id);
  }, []);

  /* las etiquetas del planeta filtran la grilla */
  useEffect(() => {
    const onFilter = (e: Event) => {
      const n = (e as CustomEvent<string>).detail;
      const f = FILTERS.find((x) => x.planet === n);
      if (!f) return;
      applyFilter(f.id);
      window.setTimeout(() => chipRefs.current.get(f.id)?.focus({ preventScroll: true }), 50);
    };
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => window.removeEventListener(FILTER_EVENT, onFilter);
  }, [applyFilter]);

  const filterLabel = t(FILTERS.find((f) => f.id === filter)?.label ?? '');

  return (
    <section id="selected-projects" data-section="works" aria-labelledby="works-title" className="hub">
      <div className="hub__inner">
        <h2 id="works-title" className="sr-only">
          {t('Trabajos', 'Works')}
        </h2>

        {all.length === 0 ? (
          // sin piezas publicadas: un aviso (antes la página se caía)
          <div className="hub__empty">
            <p className="hub__title">{t('Pronto, trabajos nuevos.', 'New work, coming soon.')}</p>
            <p className="hub__specs">
              {t('Mientras tanto, escribime: el contacto está al final.', 'Meanwhile, write to me: my contact is at the end.')}
            </p>
          </div>
        ) : (
          <>
            <div className="hub__filters" role="group" aria-label={t('Filtrar trabajos', 'Filter works')}>
              {GROUPS.map((group) => (
                <div key={group} className={`hub__chips hub__chips--${group}`}>
                  {FILTERS.filter((f) => f.group === group).map((f) => (
                    <button
                      key={f.id}
                      ref={(el) => {
                        if (el) chipRefs.current.set(f.id, el);
                        else chipRefs.current.delete(f.id);
                      }}
                      type="button"
                      className="hub__chip"
                      aria-pressed={filter === f.id}
                      onClick={() => applyFilter(f.id)}
                    >
                      {t(f.label)}
                    </button>
                  ))}
                </div>
              ))}
            </div>

            {visible.length === 0 ? (
              <div className="hub__none">
                <p>{t(`Todavía no hay piezas de ${filterLabel}.`, `No ${filterLabel} pieces yet.`)}</p>
                <button type="button" className="arch-btn" onClick={() => applyFilter('all')}>
                  {t('Ver todo', 'View all')}
                </button>
              </div>
            ) : (
              <div key={swap.n} className={`hub__grid${swap.enter ? ' is-swapped' : ''}`} style={{ '--cols': cols } as React.CSSProperties}>
                {columns.map((col, c) => (
                  <ul key={c} className="hub__col">
                    {col.map(({ work, n }) => (
                      <Card key={work.id} work={work} n={n} onOpen={onOpenWork} />
                    ))}
                  </ul>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
