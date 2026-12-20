/**
 * webs.ts — las webs hechas por Tomy, publicadas en su cuenta de Vercel. Las imágenes son
 * capturas de cada sitio a 1600×900 (la portada y otras partes de la página), en
 * public/works/web/. Para sumar una: guardá las capturas y agregá una entrada acá.
 */
import type { Work } from './display-works';

const web = (id: string, client: string, title: string, format: string, host: string, shots: number): Work => ({
  id: `web-${id}`,
  client,
  title,
  kind: 'Web',
  image: `/works/web/${id}-0.webp`,
  frames: Array.from({ length: shots - 1 }, (_, i) => `/works/web/${id}-${i + 1}.webp`),
  ratio: '16/9',
  format,
  duration: '',
  origin: '',
  categories: ['category-web', 'category-design'],
  url: `https://${host}.vercel.app`,
});

export const WEBS: Work[] = [
  web('xamwell', 'XamWell', 'Tienda online', 'React · Firebase · Mercado Pago', 'tomypowell-xamwell', 3),
  web('arkva', 'ARKVA', 'Estudio de arquitectura (concepto)', 'React · TypeScript · Motion', 'tomypowell-arkva', 3),
  web('aura', 'Aura', 'Sitio de varias páginas', 'React Router · TypeScript · Motion', 'tomypowell-aura-web', 3),
  web('reset', 'Reset Studio', 'Portfolio interactivo', 'React · Motion · Matter.js', 'tomypowell-reset-portfolio', 3),
  web('dev', 'Wopell', 'Portfolio de desarrollo', 'React · TypeScript', 'tomypowell', 2),
];
