/**
 * cv.ts — el CV de motion que se descarga desde el botón fijo de arriba a la derecha (CvButton),
 * uno por idioma: se baja el del idioma en que se está viendo el sitio.
 * El español es una copia del PDF de Illustrator; el inglés, la misma hoja con los textos
 * traducidos. Los dos van sin el celular (lo pidió Tomy: los archivos son públicos). Si se
 * actualiza el CV, exportarlo sin el número y reemplazar los dos.
 */
import { asset } from '../lib/asset';
import type { Lang } from '../lib/idioma';

/* `file`: el nombre con el que se guarda en la compu de quien lo baja */
export const CV: Record<Lang, { href: string; file: string }> = {
  es: { href: asset('/cv/Tomy_Powell_CV_Motion.pdf'), file: 'Tomy_Powell_CV_Motion.pdf' },
  en: { href: asset('/cv/Tomy_Powell_CV_Motion_EN.pdf'), file: 'Tomy_Powell_CV_Motion_EN.pdf' },
};
