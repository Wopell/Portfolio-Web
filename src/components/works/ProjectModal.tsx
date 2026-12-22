import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowUpRight, Play, X } from 'lucide-react';
import { byKeyboard } from '../../lib/inputMode';
import { useT, type Txt } from '../../lib/idioma';
import { ProjectItem } from '../../data/projects';
import { thumbOf } from '../../data/display-works';
import { Preview } from './Preview';
import './hub.css';

/** qué dice el botón que lleva a la pieza, según dónde está */
const linkLabel = (url: string): Txt =>
  /youtube\.com|youtu\.be/.test(url)
    ? { es: 'Ver en YouTube', en: 'Watch on YouTube' }
    : /behance\.net/.test(url)
      ? { es: 'Ver en Behance', en: 'View on Behance' }
      : /instagram\.com/.test(url)
        ? { es: 'Ver en Instagram', en: 'View on Instagram' }
        : { es: 'Abrir la web', en: 'Open the website' };

const NO_FRAMES: string[] = [];

/** lo que tarda en irse (el mismo tiempo que .sheet en hub.css) */
const EXIT_MS = 180;

/**
 * La ficha de cada pieza. Entra y sale con transiciones de CSS (hub.css): corren aparte del
 * hilo principal, que justo está montando la imagen y el video, y si se la cierra o se abre
 * otra en el medio siguen desde donde estaban. Con teclado, abre y cierra al instante.
 */
export const ProjectModal: React.FC<{
  project: ProjectItem | null;
  onClose: () => void;
}> = ({ project, onClose }) => {
  const t = useT();
  const [rendered, setRendered] = useState<ProjectItem | null>(null);
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  /* el reproductor de YouTube se carga recién al tocar «Reproducir» */
  const [playing, setPlaying] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const exitTimer = useRef(0);

  useEffect(() => {
    if (!project) return; // cerrada: la saca el timer de close()
    window.clearTimeout(exitTimer.current);
    setInstant(byKeyboard());
    setRendered(project);
    setPlaying(false);
    setOpen(true);
  }, [project]);

  const shown = Boolean(rendered);
  useEffect(() => {
    if (!shown) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.querySelector<HTMLButtonElement>('[data-modal-close]')?.focus({ preventScroll: true });
    // la página no scrollea, pero la barra conserva su lugar: si desaparece, todo el fondo
    // se corre 15 px y se vuelve a medir justo mientras entra la ficha. Ese hueco lo pinta
    // el fondo del documento: el tono del velo sobre el papel, para que no quede una franja
    const { body, documentElement: html } = document;
    const prevOverflow = body.style.overflow;
    html.style.scrollbarGutter = 'stable';
    html.style.backgroundColor = '#3a3630';
    body.style.overflow = 'hidden';
    return () => {
      body.style.overflow = prevOverflow;
      html.style.scrollbarGutter = '';
      html.style.backgroundColor = '';
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, [shown]);

  useEffect(() => () => window.clearTimeout(exitTimer.current), []);

  const close = useCallback(() => {
    const now = byKeyboard();
    setInstant(now);
    setOpen(false);
    window.clearTimeout(exitTimer.current);
    exitTimer.current = window.setTimeout(() => setRendered(null), now ? 0 : EXIT_MS);
    onClose(); // ya mismo: mientras se va se puede abrir otra, o la misma
  }, [onClose]);

  /* Escape cierra solo la ficha (captura + stopPropagation: el catálogo de
     abajo no recibe la misma tecla); Tab queda atrapado adentro */
  useEffect(() => {
    if (!rendered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])')];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const inside = panelRef.current.contains(document.activeElement);
        if (e.shiftKey && (document.activeElement === first || !inside)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [rendered, close]);

  if (!rendered) return null;
  // datos incompletos: sin título vacío ni separadores huérfanos
  const title = rendered.title.trim() || t('Sin título', 'Untitled');
  const vertical = rendered.ratio === '9/16';
  const square = rendered.ratio === '1/1';
  const meta = [rendered.client, rendered.tag, rendered.year].map((s) => (s ?? '').trim()).filter(Boolean);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(`Proyecto ${title}`, `Project ${title}`)}
      className={`sheet${open ? ' is-open' : ''}${instant ? ' is-instant' : ''} fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-8 bg-[#191510]/85 backdrop-blur-md`}
      onClick={close}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="sheet__panel relative max-w-4xl w-full max-h-full bg-[#191510] border border-white/10 rounded-3xl overflow-x-hidden overflow-y-auto overscroll-contain shadow-2xl flex flex-col"
      >
        {/* si la ficha no entra en la pantalla, scrollea adentro y la X se queda arriba */}
        <div className="sticky top-0 z-30 h-0 shrink-0 flex justify-end">
        <button
          type="button"
          data-modal-close
          onClick={close}
          className="mt-4 mr-4 shrink-0 w-11 h-11 flex items-center justify-center rounded-full bg-[#191510]/60 text-white hover:bg-white hover:text-[#191510] [transition:background-color_200ms_ease,color_200ms_ease,scale_160ms_var(--arch-ease)] motion-safe:active:scale-[0.97] shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          aria-label={t('Cerrar modal', 'Close')}
        >
          <X size={18} />
        </button>
        </div>

        {/* la pieza en su formato: horizontal a todo el ancho, vertical centrada */}
        <div
          className="relative mx-auto shrink-0 overflow-hidden bg-[#191510]"
          style={
            vertical
              ? { aspectRatio: '9 / 16', height: 'min(62vh, 760px)', maxWidth: '100%' }
              : square
                ? { aspectRatio: '1 / 1', width: 'min(100%, 62vh, 640px)' }
                : { aspectRatio: '16 / 9', maxHeight: '55vh', width: '100%' }
          }
        >
          <img
            src={rendered.image}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover bg-cover bg-center"
            /* mientras llega la grande, la miniatura que ya está en la galería */
            style={{ backgroundImage: `url("${thumbOf(rendered.image)}")` }}
            onError={(e) => {
              e.currentTarget.style.visibility = 'hidden';
            }}
          />
          {/* el clip corto (o los otros momentos) sobre la portada; al reproducir el video, se va */}
          {!playing && <Preview key={rendered.id} clip={rendered.clip} frames={rendered.frames ?? NO_FRAMES} />}
          {rendered.youtubeId &&
            (playing ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${rendered.youtubeId}?autoplay=1&rel=0&playsinline=1`}
                title={t(`${title} en YouTube`, `${title} on YouTube`)}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                onLoad={(e) => e.currentTarget.classList.add('is-on')}
                className="player absolute inset-0 z-20 w-full h-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label={t(`Reproducir ${title}`, `Play ${title}`)}
                className="group absolute inset-0 z-10 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:-outline-offset-4"
              >
                <span className="flex items-center justify-center w-16 h-16 rounded-full bg-[#f2efe6] text-[#191510] shadow-lg [transition:scale_160ms_var(--arch-ease),background-color_150ms_ease] group-hover:bg-white motion-safe:pointer-fine:group-hover:scale-[1.04] motion-safe:group-active:scale-[0.97]">
                  <Play size={22} className="ml-0.5" fill="currentColor" aria-hidden="true" />
                </span>
              </button>
            ))}
        </div>

        <div className="shrink-0 p-6 md:p-8 text-white">
          {/* cada dato trae su «•» adelante y el margen negativo esconde el primero de cada línea:
              ninguna empieza ni termina con un punto suelto */}
          <div className="overflow-hidden mb-3">
            <p className="flex flex-wrap gap-y-1 -ml-6 text-[0.875rem] font-semibold text-[#f2efe6]/70 uppercase tracking-[0.08em]" style={{ fontFamily: 'var(--arch-sans)' }}>
              {meta.map((m, i) => (
                <span key={i} className="flex min-w-0">
                  <span aria-hidden="true" className="shrink-0 w-6 text-center">•</span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">{m}</span>
                </span>
              ))}
            </p>
          </div>
          <h2 className="text-4xl md:text-5xl leading-none [overflow-wrap:anywhere]" style={{ fontFamily: 'var(--arch-serif)' }}>
            {title}
          </h2>
          {rendered.url && (
            <a
              href={rendered.url}
              target="_blank"
              rel="noopener noreferrer"
              /* con video, reproducir es lo principal y el link acompaña; sin video, el link es el botón */
              className={`inline-flex items-center gap-1.5 min-h-[44px] font-semibold origin-left motion-safe:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                rendered.youtubeId
                  ? 'mt-4 text-[0.875rem] uppercase tracking-[0.08em] text-[#f2efe6]/70 hover:text-white underline-offset-4 hover:underline [transition:color_200ms_ease,scale_160ms_var(--arch-ease)]'
                  : 'mt-6 px-6 rounded-full text-base bg-[#f2efe6] text-[#191510] hover:bg-white [transition:background-color_150ms_ease,scale_160ms_var(--arch-ease)]'
              }`}
              style={{ fontFamily: 'var(--arch-sans)' }}
            >
              {t(linkLabel(rendered.url))}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
