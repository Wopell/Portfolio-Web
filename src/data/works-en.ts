/**
 * works-en.ts — las piezas en inglés. Los títulos llegan de YouTube, Behance e Instagram como
 * Tomy los escribió; acá va la traducción de los que describen la pieza, por su id. Los que
 * no están (nombres de campaña, piezas nuevas) se muestran con su título original.
 */
import type { Txt } from '../lib/idioma';
import type { Work, WorkKind } from './display-works';

const TITLE: Record<string, string> = {
  'yt-K6phtXPDcH8': 'Lubrication and Reliability Seminar',
  'yt-SpoDc1mFZ_U': 'LDB meeting',
  'yt-iJnMDah4gwE': 'World Cup',
  'yt-UTt8S3hNtB4': '2024 spot',
  'yt-ZXuLvEllf_Q': 'Postproduction and Visual Effects II',
  'yt-JukRP80BqFA': 'South company reel',
  'yt--SEsXhdf4zc': 'Postproduction, assignment 2',
  'yt-Sg0mR9xk6jI': 'Elemento R logo',
  'yt-xXTcseLZIIg': 'Computer render',
  'ig-DZiYRjssxdb': 'There’s a problem with designers',
  'ig-ChIYmQ9u7Fj': 'Shippo, logo animation',
  'ig-ChFt_fDPYpv': 'Text animation practice',
  'ig-Cgzte-YOgO9': 'After Effects practice',
  'ig-CaWDZkmMvEf': 'First 3D test on real footage',
  'web-xamwell': 'Online store',
  'web-arkva': 'Architecture studio (concept)',
  'web-aura': 'Multi-page website',
  'web-reset': 'Interactive portfolio',
  'web-dev': 'Developer portfolio',
};

const CLIENT: Record<string, string> = { 'Proyecto personal': 'Personal project' };

const KIND: Partial<Record<WorkKind, string>> = {
  Animación: 'Animation',
  IA: 'AI',
  Edición: 'Editing',
  Diseño: 'Design',
};

/** título, cliente y disciplina de una pieza en el idioma elegido (`t` es el de useT) */
export const workText = (w: Work, t: (es: Txt, en?: string) => string) => ({
  title: t(w.title.trim(), TITLE[w.id]) || t('Sin título', 'Untitled'),
  client: t(w.client.trim(), CLIENT[w.client.trim()]),
  kind: t(w.kind, KIND[w.kind]),
});
