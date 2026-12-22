/**
 * display-works.ts — las piezas de /works. Nada se carga a mano desde archivos propios: todo
 * sale de las redes de Tomy y de las webs que publicó.
 *
 *   youtube-works.json  el canal de YouTube (scripts/sync-youtube.mjs)
 *   redes-works.json    Behance e Instagram (scripts/sync-redes.mjs)
 *   webs.ts             sus webs
 *   clips.json          qué piezas tienen un clip corto (scripts/clip.mjs)
 *
 * Cómo se lee cada red está en DIRECTION.md, «De dónde salen las piezas».
 */

import { asset } from '../lib/asset';
import type { Txt } from '../lib/idioma';
import { readDataMode, worksFor, WORST_EMAIL } from './worst-case';
import { WEBS } from './webs';
import YOUTUBE from './youtube-works.json';
import REDES from './redes-works.json';
import CLIPS from './clips.json';

export type WorkKind = 'Animación' | '3D' | 'IA' | 'Post' | 'VFX' | 'Edición' | 'Reel' | 'Video' | 'Diseño' | 'Web';
export type CategoryId =
  | 'category-animation'
  | 'category-3d-art'
  | 'category-ia'
  | 'category-post-production'
  | 'category-design'
  | 'category-web';

export interface Work {
  id: string;
  client: string;
  title: string;
  kind: WorkKind;
  /** portada */
  image: string;
  /** otros momentos de la pieza: si no tiene clip, la tarjeta los pasa sobre la portada */
  frames: string[];
  /** clip corto del video, sin audio: corre sobre la portada */
  clip?: string;
  /** el mismo clip en grande, para el cierre de /works */
  clipHd?: string;
  /** proporción: horizontal, vertical o cuadrada */
  ratio: '16/9' | '9/16' | '1/1';
  format: string;
  duration: string;
  /** de dónde viene: «- W» en el título del video, trabajo; «- DV», universidad */
  origin: 'trabajo' | 'universidad' | '';
  /** disciplinas; vacío = solo en «Todo» */
  categories: CategoryId[];
  /** fecha de publicación (ISO); las webs no tienen */
  published?: string;
  /** el video en YouTube: la ficha lo reproduce */
  youtubeId?: string;
  /** dónde verla completa */
  url?: string;
}

/* En desarrollo, `?data=worst|empty|one|many` cambia las piezas por datos de peor
   caso (worst-case.ts). En producción siempre son las reales. */
const DEV_MODE = import.meta.env.DEV ? readDataMode() : null;

const REAL_WORKS: Work[] = [...(YOUTUBE as Work[]), ...WEBS, ...(REDES as Work[])].map((w) => {
  const clip = (CLIPS as Record<string, { hd: boolean }>)[w.id];
  return {
    ...w,
    image: asset(w.image),
    frames: w.frames.map(asset),
    clip: clip && asset(`/works/clips/${w.id}.mp4`),
    clipHd: clip?.hd ? asset(`/works/clips/${w.id}-hd.mp4`) : undefined,
  };
});

export const WORKS: Work[] = DEV_MODE ? worksFor(DEV_MODE, REAL_WORKS) : REAL_WORKS;

/** mail de contacto del cierre */
export const CONTACT_EMAIL = DEV_MODE === 'worst' ? WORST_EMAIL : 'tomy.wopell@gmail.com';

/**
 * Filtros de la grilla, en dos grupos: de dónde viene la pieza y qué disciplina es. `planet`
 * es el número con el que las etiquetas del planeta (planet-tags.ts) piden ese filtro.
 */
export const FILTERS = [
  { id: 'all', label: { es: 'Todo', en: 'All' }, planet: '000', group: 'origin' },
  { id: 'trabajo', label: { es: 'Trabajo', en: 'Work' }, planet: '', group: 'origin' },
  { id: 'universidad', label: { es: 'Universidad', en: 'University' }, planet: '', group: 'origin' },
  { id: 'category-web', label: { es: 'Webs', en: 'Websites' }, planet: '', group: 'origin' },
  { id: 'category-animation', label: { es: 'Animación', en: 'Animation' }, planet: '001', group: 'craft' },
  { id: 'category-post-production', label: 'Post', planet: '004', group: 'craft' },
  { id: 'category-3d-art', label: '3D', planet: '002', group: 'craft' },
  { id: 'category-design', label: { es: 'Diseño', en: 'Design' }, planet: '005', group: 'craft' },
  { id: 'category-ia', label: { es: 'IA', en: 'AI' }, planet: '003', group: 'craft' },
] as const satisfies readonly { id: string; label: Txt; planet: string; group: 'origin' | 'craft' }[];

export type FilterId = (typeof FILTERS)[number]['id'];

/** ¿la pieza entra en este filtro? */
export const inFilter = (w: Work, id: FilterId) =>
  id === 'all' || (id === 'trabajo' || id === 'universidad' ? w.origin === id : w.categories.includes(id));

/** evento que emite el planeta para filtrar la grilla (detail = número de filtro) */
export const FILTER_EVENT = 'works:filter';

/** la miniatura de una imagen (public/works/thumbs), la que usa la galería */
export const thumbOf = (src: string) => src.replace('/works/', '/works/thumbs/');
