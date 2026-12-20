/**
 * cv.ts — el CV de motion que se descarga desde el botón fijo de arriba a la derecha (CvButton).
 * Es una copia del PDF de Illustrator sin el celular (lo pidió Tomy: el archivo es
 * público). Si se actualiza el CV, exportarlo sin el número y reemplazar este archivo.
 */
import { asset } from '../lib/asset';

export const CV = {
  href: asset('/cv/Tomy_Powell_CV_Motion.pdf'),
  /* nombre con el que se guarda en la compu de quien lo baja */
  file: 'Tomy_Powell_CV_Motion.pdf',
};
