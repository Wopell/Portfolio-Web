/**
 * planet-tags.ts — las etiquetas que orbitan el planeta de /works. Cada una es una forma
 * animada (planetTagsGL.ts) con su nombre debajo; clic la lleva a la galería, filtrada.
 *
 * Los oficios salen de «Sobre mí» (about.ts): motion, 3D, IA, edición, diseño sonoro,
 * dirección de arte… Nada inventado.
 *
 * Las órbitas comparten período, así el baile se repite igual en cada vuelta y se pudo
 * buscar un juego de ángulos en el que las etiquetas nunca se tocan (ni en escritorio ni en
 * el teléfono). Si cambiás una órbita o el largo de un nombre, mirá una vuelta
 * entera: puede aparecer un cruce.
 */

import type { Txt } from '../lib/idioma';

export type TagShape = 'motion' | 'keyframe' | 'cube' | 'star' | 'lens' | 'satellite' | 'cut' | 'bars' | 'eye';

export interface PlanetTag {
  shape: TagShape;
  label: Txt;
  /** nombre completo para lectores de pantalla, si la etiqueta va abreviada */
  name?: Txt;
  /** filtro de la galería que abre: el `planet` de FILTERS ('000' = Todo) */
  filter: '000' | '001' | '002' | '003' | '004' | '005';
  /** color plano de la forma cuando el navegador no tiene WebGL2 */
  flat: string;
  orbit: {
    radiusMultiplier: number;
    period: number;
    initialPhase: number;
    tiltX: number;
    tiltZ: number;
    direction: number;
  };
  /** lugar fijo con prefers-reduced-motion, en radios del planeta */
  still: { xNorm: number; yNorm: number; zNorm: number };
}

/* objetos decorativos, en tinta: no son etiquetas, no se clickean y pasan por debajo de ellas */
export type DecorShape = 'moon' | 'probe' | 'planet' | 'moonlet';
export type PlanetDecor = { shape: DecorShape } & Pick<PlanetTag, 'orbit' | 'still'>;

const PERIOD = 48; // segundos por vuelta, la misma para todas
const deg = (d: number) => (d * Math.PI) / 180;
const orbit = (radiusMultiplier: number, tiltX: number, tiltZ: number, initialPhase: number) => ({
  radiusMultiplier,
  period: PERIOD,
  initialPhase,
  tiltX: deg(tiltX),
  tiltZ: deg(tiltZ),
  direction: 1,
});

export const PLANET_TAGS: PlanetTag[] = [
  { shape: 'motion', label: 'Motion', filter: '001', flat: '#191510', orbit: orbit(1.46, 51, -6, 0.78), still: { xNorm: -1.4, yNorm: 0.92, zNorm: 0.6 } },
  { shape: 'keyframe', label: { es: 'Animación', en: 'Animation' }, filter: '001', flat: '#3f2fd6', orbit: orbit(1.53, -70, -21, 4.07), still: { xNorm: 1.4, yNorm: 0.92, zNorm: 0.6 } },
  { shape: 'cube', label: '3D', filter: '002', flat: '#ff7a59', orbit: orbit(1.66, 69, -30, 2.23), still: { xNorm: -1.4, yNorm: 0, zNorm: 0.6 } },
  { shape: 'star', label: { es: 'IA', en: 'AI' }, filter: '003', flat: '#ff4b2e', orbit: orbit(1.43, -43, 24, 5.09), still: { xNorm: 1.4, yNorm: 0, zNorm: 0.6 } },
  { shape: 'lens', label: 'Post', name: { es: 'Postproducción', en: 'Postproduction' }, filter: '004', flat: '#19c9ee', orbit: orbit(1.37, -44, 3, 2.62), still: { xNorm: -1.4, yNorm: -0.92, zNorm: 0.6 } },
  { shape: 'satellite', label: { es: 'Diseño', en: 'Design' }, filter: '005', flat: '#ff2f9d', orbit: orbit(1.48, 49, 1, 4.72), still: { xNorm: 0, yNorm: 1.02, zNorm: 0.8 } },
  { shape: 'cut', label: { es: 'Edición', en: 'Editing' }, filter: '004', flat: '#ff5fb4', orbit: orbit(1.42, 64, 25, 3.4), still: { xNorm: 1.4, yNorm: -0.92, zNorm: 0.6 } },
  { shape: 'bars', label: { es: 'Sonido', en: 'Sound' }, name: { es: 'Diseño sonoro', en: 'Sound design' }, filter: '000', flat: '#ffb52e', orbit: orbit(1.5, -43, -27, 0.37), still: { xNorm: 0, yNorm: -1.12, zNorm: 0.8 } },
  { shape: 'eye', label: { es: 'Arte', en: 'Art' }, name: { es: 'Dirección de arte', en: 'Art direction' }, filter: '000', flat: '#4b63e0', orbit: orbit(1.59, -67, 42, 0.87), still: { xNorm: 0, yNorm: 0, zNorm: 0.9 } },
];

/* cada uno con su propia velocidad: cruzan el baile de las etiquetas en vez de seguirlo */
export const PLANET_DECOR: PlanetDecor[] = [
  { shape: 'moon', orbit: { ...orbit(1.54, 62, -22, Math.PI), period: 34 }, still: { xNorm: -0.72, yNorm: 1.06, zNorm: 0.5 } },
  { shape: 'probe', orbit: { ...orbit(1.3, -65, 18, Math.PI / 2), period: 24 }, still: { xNorm: 0.8, yNorm: 1.1, zNorm: 0.5 } },
  { shape: 'planet', orbit: { ...orbit(1.48, -55, -26, 0), period: 28, direction: -1 }, still: { xNorm: 0.82, yNorm: -1.06, zNorm: 0.5 } },
  { shape: 'moonlet', orbit: { ...orbit(1.38, 68, -16, Math.PI * 1.5), period: 36 }, still: { xNorm: -0.74, yNorm: -1.1, zNorm: 0.5 } },
];
