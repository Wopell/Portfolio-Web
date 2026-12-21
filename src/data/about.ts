/**
 * about.ts — los datos de «Sobre mí» (todo real: el CV de Tomy y la versión anterior de
 * la página; los niveles de software son su propia evaluación, actualizada por él el
 * 26 nov 2026).
 *
 * En desarrollo, `?data=worst|empty|one` cambia estos datos por los de peor caso, con el
 * mismo selector de abajo al centro que /works (DevDataToggle). En producción siempre
 * son los reales.
 */
import type { Txt } from '../lib/idioma';
import { readDataMode, WORST_EMAIL } from './worst-case';

export interface SoftwareItem {
  code: Txt;
  name: Txt;
  level: number;
}

export interface SoftwareGroup {
  name: Txt;
  items: SoftwareItem[];
  /** lo próximo a aprender: casilla punteada, sin nivel */
  next?: boolean;
}

export interface Polaroid {
  src: string;
  caption: Txt;
  alt: Txt;
}

export interface LogEntry {
  when: Txt;
  title: string;
  role: Txt;
  text: Txt;
}

export interface Channel {
  label: string;
  href: string;
  detail: string;
  external: boolean;
}

export interface AboutData {
  software: SoftwareGroup[];
  technical: Txt[];
  soft: Txt[];
  tags: Txt[];
  polaroids: Polaroid[];
  log: LogEntry[];
  achievements: { big: string; text: Txt }[];
  channels: Channel[];
}

const DEMO: AboutData = {
  /* agrupados por nivel: 80 o más es dominio */
  software: [
    {
      name: { es: 'Dominio', en: 'Proficient' },
      items: [
        { code: 'Ae', name: 'After Effects', level: 100 },
        { code: 'Ai', name: 'Illustrator', level: 100 },
        { code: 'Ps', name: 'Photoshop', level: 100 },
        { code: 'Bl', name: 'Blender', level: 90 },
        { code: { es: 'IA', en: 'AI' }, name: { es: 'IA generativa', en: 'Generative AI' }, level: 90 },
        { code: 'Pr', name: 'Premiere Pro', level: 85 },
        { code: 'Wb', name: { es: 'Diseño web', en: 'Web design' }, level: 85 },
        { code: 'Pt', name: 'Substance Painter', level: 80 },
      ],
    },
    {
      name: { es: 'En aprendizaje', en: 'Learning' },
      items: [
        { code: 'Dv', name: 'DaVinci Resolve', level: 60 },
        { code: 'Un', name: 'Unity', level: 40 },
        { code: 'Cf', name: 'ComfyUI', level: 40 },
        { code: 'Nk', name: 'Nuke', level: 20 },
      ],
    },
    {
      name: { es: 'Lo próximo', en: 'Up next' },
      next: true,
      items: [
        { code: 'UE', name: 'Unreal Engine 5', level: 0 },
        { code: 'Hd', name: 'Houdini', level: 0 },
      ],
    },
  ],
  technical: [
    { es: 'Motion graphics 2D', en: '2D motion graphics' },
    { es: 'Modelado y escultura 3D', en: '3D modeling and sculpting' },
    { es: 'Dirección de arte con IA', en: 'AI art direction' },
    { es: 'Edición y diseño sonoro', en: 'Editing and sound design' },
  ],
  soft: [
    { es: 'Comunicador visual claro', en: 'Clear visual communicator' },
    { es: 'Autodidacta y curioso', en: 'Self-taught and curious' },
    { es: 'Proyectos de punta a punta', en: 'End-to-end projects' },
    { es: 'Cómodo en equipo y con clientes', en: 'At ease with teams and clients' },
  ],
  /* intereses y hobbies, entre corchetes */
  tags: [
    { es: 'Animación 2.5D', en: '2.5D animation' },
    'Hand painted',
    { es: 'Arte de videojuegos', en: 'Video game art' },
    { es: '3D estilizado', en: 'Stylized 3D' },
    'Arcane',
    'Fortiche',
    'League of Legends',
    { es: 'Videojuegos', en: 'Video games' },
    { es: 'Vóley', en: 'Volleyball' },
    'CrossFit',
    { es: 'Física', en: 'Physics' },
    { es: 'Computadoras y máquinas', en: 'Computers and machines' },
  ],
  polaroids: [
    { src: '/works/thumbs/yt/UxOEqviCo44-0.webp', caption: 'Naldo · VFX', alt: { es: 'Fotograma de «Sedes de tu pasión» para Naldo: una familia con camisetas rojas festeja un gol en el sillón', en: 'Still from “Sedes de tu pasión” for Naldo: a family in red jerseys celebrates a goal on the couch' } },
    { src: '/works/thumbs/yt/UTt8S3hNtB4-2.webp', caption: { es: 'Footy · animación', en: 'Footy · animation' }, alt: { es: 'Fotograma del spot 2024 de Footy', en: 'Still from the 2024 Footy spot' } },
    { src: '/works/thumbs/yt/-SEsXhdf4zc-0.webp', caption: { es: 'Da Vinci · posproducción', en: 'Da Vinci · postproduction' }, alt: { es: 'Fotograma de un trabajo de posproducción de la Escuela Da Vinci: una máscara de teatro armada con recortes y el título «The Slave Circus»', en: 'Still from a postproduction assignment at Escuela Da Vinci: a theater mask made of cutouts and the title “The Slave Circus”' } },
  ],
  log: [
    {
      when: { es: '2025 — hoy', en: '2025 — present' },
      title: 'XamWell',
      role: { es: 'Cofundador · 3D & 2D artist', en: 'Co-founder · 3D & 2D artist' },
      text: {
        es: 'Modelado y escultura 3D (Blender, ZBrush) de piezas impresas; dirección de arte, identidad y desarrollo comercial del estudio.',
        en: '3D modeling and sculpting (Blender, ZBrush) of printed pieces; art direction, brand identity and business development for the studio.',
      },
    },
    {
      when: '2023 — 2025',
      title: 'South',
      role: { es: 'Animador · investigador y operador de IA', en: 'Animator · AI researcher and operator' },
      text: {
        es: 'Flujos de nodos en ComfyUI y dirección de arte con IA (Kling, Seedance 2.0, Nano Banana Pro); motion 2D para Salta Cautiva, Banco Chat y Naldo Sedes.',
        en: 'Node workflows in ComfyUI and AI art direction (Kling, Seedance 2.0, Nano Banana Pro); 2D motion for Salta Cautiva, Banco Chat and Naldo Sedes.',
      },
    },
    {
      when: { es: '3 años', en: '3 years' },
      title: 'Freelance',
      role: { es: 'Motion grapher y editor de video', en: 'Motion designer and video editor' },
      text: {
        es: 'Motion graphics, edición y diseño sonoro para General Motors, Johnnie Walker, Diageo, Guinness y Contagram, entre otras.',
        en: 'Motion graphics, editing and sound design for General Motors, Johnnie Walker, Diageo, Guinness and Contagram, among others.',
      },
    },
    {
      when: '2022 — 2026',
      title: 'Escuela Da Vinci',
      role: { es: 'Diseño Multimedial', en: 'Multimedia Design' },
      text: {
        es: 'Me recibí en agosto de 2026 con 9,45 de promedio (título en trámite). Antes, la certificación en Diseño Digital y Producción Audiovisual (2022 — 2023).',
        en: 'Graduated in August 2026 with a 9.45/10 average (official degree in process). Before that, the certificate in Digital Design and Audiovisual Production (2022 — 2023).',
      },
    },
  ],
  achievements: [
    { big: '2022', text: { es: 'Gané la categoría Scaled de CrossFit en el box Orkos.', en: 'Won the CrossFit Scaled category at the Orkos box.' } },
    { big: '2025', text: { es: 'Cofundé XamWell, un estudio de impresión 3D.', en: 'Co-founded XamWell, a 3D printing studio.' } },
    { big: '30', text: { es: 'marcas en el portfolio, de Diageo a General Motors.', en: 'brands in the portfolio, from Diageo to General Motors.' } },
  ],
  channels: [
    { label: 'Email', href: 'mailto:tomy.wopell@gmail.com', detail: 'tomy.wopell@gmail.com', external: false },
    { label: 'Instagram', href: 'https://www.instagram.com/wopell.art/', detail: '@wopell.art', external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tomy-powell-383536273/', detail: 'Tomy Powell', external: true },
    { label: 'Telegram', href: 'https://t.me/wopell', detail: '@wopell', external: true },
  ],
};

/* Peor caso: lo que un dato real podría traer el día que se actualice la página. Una
   falla distinta por fila, como llegan los datos reales. */
const WORST: AboutData = {
  software: [
    {
      name: 'Dominio',
      items: [
        { code: 'Ae', name: 'Adobe After Effects', level: 100 },
        { code: 'Pt', name: 'Adobe Substance 3D Painter', level: 100 },
        { code: 'C4', name: 'Maxon Cinema 4D + Redshift', level: 95 },
        { code: 'Bl', name: 'Blender', level: 90 },
        { code: 'IA', name: 'Stable Diffusion, Midjourney y Flux', level: 85 },
      ],
    },
    {
      name: 'En aprendizaje',
      items: [
        { code: 'Td', name: 'TouchDesigner', level: 5 },
        { code: 'Hd', name: 'SideFX Houdini FX', level: 1 },
      ],
    },
    {
      name: 'Lo próximo',
      next: true,
      items: [{ code: 'UE', name: 'Unreal Engine 5.4 con MetaHuman', level: 0 }],
    },
  ],
  technical: ['Dirección de arte con IA generativa para campañas multiplataforma', 'Rotoscopía', 'Edición y diseño sonoro'],
  soft: ['Comunicador visual claro con clientes y equipos internacionales', 'Inglés'],
  tags: [
    'Computadoras y máquinas de fabricación aditiva',
    'Rotoscopía',
    'League of Legends: Wild Rift',
    'Đồ họa chuyển động',
    'アニメーション',
    'Animación 2.5D',
    'Hand painted',
    'Arte de videojuegos',
    '3D estilizado',
    'Arcane',
    'Fortiche',
    'Vóley',
    'CrossFit',
    'Física',
    'Fotografía analógica de 35 mm y revelado en casa',
    'Sintetizadores modulares',
  ],
  polaroids: [
    { src: '/works/thumbs/yt/K6phtXPDcH8-1.webp', caption: 'Northwind Industries Holdings · animación 2D para redes sociales', alt: 'Fotograma de una animación' },
    { src: '/works/thumbs/falta-este-archivo.webp', caption: 'J · 3D', alt: 'Fotograma que no existe' },
    { src: '/works/thumbs/yt/-SEsXhdf4zc-0.webp', caption: "Seán O'Brien-Ó Súilleabháin & Asociados · posproducción", alt: 'Fotograma de un collage' },
  ],
  log: [
    {
      when: 'Ene 2023 — Ago 2025',
      title: 'Northwind Industries Holdings Latinoamérica',
      role: 'Director de arte, animador 2D/3D y operador de inteligencia artificial generativa',
      text: 'Flujos de nodos en ComfyUI para campañas de lanzamiento regionales, dirección de arte asistida por IA (Kling, Seedance 2.0, Nano Banana Pro), motion 2D para piezas de redes, coordinación con agencias de medios en cuatro países y entrega de más de 300 variantes por campaña.',
    },
    { when: '2025 — hoy', title: 'IO', role: '', text: '' },
    {
      when: '3 años',
      title: 'Đặng Thị Ngọc Hân & Asociados',
      role: 'Freelance',
      text: 'Motion graphics para bartholomew.fitzgerald@northwind-industries-holdings.example.com y otras cuentas.',
    },
  ],
  achievements: [
    { big: '1.284', text: 'piezas entregadas en 2025.' },
    { big: '12.500', text: 'seguidores en Instagram.' },
    { big: '1', text: 'estudio cofundado.' },
  ],
  channels: [
    { label: 'Email', href: `mailto:${WORST_EMAIL}`, detail: WORST_EMAIL, external: false },
    { label: 'Instagram', href: 'https://instagram.com/aleksandra.wisniewska.kowalczyk.studio', detail: '@aleksandra.wisniewska.kowalczyk.studio', external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/aleksandra-wisniewska-kowalczyk-0b1a2c3d4', detail: 'aleksandra-wisniewska-kowalczyk-0b1a2c3d4', external: true },
    { label: 'Telegram', href: 'https://t.me/wopell', detail: '@wopell', external: true },
  ],
};

const EMPTY: AboutData = {
  software: [],
  technical: [],
  soft: [],
  tags: [],
  polaroids: [],
  log: [],
  achievements: [],
  channels: DEMO.channels,
};

const ONE: AboutData = {
  software: [{ ...DEMO.software[0], items: DEMO.software[0].items.slice(0, 1) }],
  technical: DEMO.technical.slice(0, 1),
  soft: DEMO.soft.slice(0, 1),
  tags: DEMO.tags.slice(0, 1),
  polaroids: DEMO.polaroids.slice(0, 1),
  log: DEMO.log.slice(0, 1),
  achievements: DEMO.achievements.slice(0, 1),
  channels: DEMO.channels.slice(0, 1),
};

const MODE = import.meta.env.DEV ? readDataMode() : null;

export const ABOUT: AboutData = MODE === 'worst' ? WORST : MODE === 'empty' ? EMPTY : MODE === 'one' ? ONE : DEMO;
