/**
 * projects.ts — forma de la ficha (modal) de cada pieza.
 * Las piezas reales viven en display-works.ts; acá solo se adaptan a la ficha.
 */

import type { Txt } from '../lib/idioma';
import type { Work } from './display-works';
import { workText } from './works-en';

export interface ProjectItem {
  id: string;
  title: string;
  client: string;
  tag: string;
  /** tecnología de la web · duración del video */
  year: string;
  image: string;
  /** otros momentos de la pieza, y su proporción */
  frames?: string[];
  /** clip corto del video, sin audio */
  clip?: string;
  ratio?: '16/9' | '9/16' | '1/1';
  /** el video en YouTube: la ficha lo reproduce al tocar «Reproducir» */
  youtubeId?: string;
  url?: string;
  /** heredado: solo lo usan componentes viejos sin uso (AsciiWorld) */
  description?: string;
}

/** heredado: tipo de los componentes viejos sin uso (src/components/ProjectFolders.tsx) */
export interface CategoryData {
  id: string;
  title: string;
  number: string;
  subtitle: string;
  description: string;
  image: string;
  badgeColor: string;
  tabBg: string;
  tabText: string;
  projectNote: string;
  stampTag: string;
  projects: ProjectItem[];
}

export function workToProject(w: Work, t: (es: Txt, en?: string) => string): ProjectItem {
  const { title, client, kind } = workText(w, t);
  return {
    id: w.id,
    title,
    client,
    tag: kind,
    year: [w.format, w.duration].map((s) => s.trim()).filter(Boolean).join(' · '),
    image: w.image,
    frames: w.frames,
    clip: w.clip,
    ratio: w.ratio,
    youtubeId: w.youtubeId,
    url: w.url,
  };
}
