/**
 * about.ts — los datos de «Sobre mí» (todo real: el CV de Tomy y la versión anterior de
 * la página; los niveles de software son su propia evaluación, actualizada por él el
 * 26 nov 2026).
 *
 * En desarrollo, `?data=worst|empty|one` cambia estos datos por los de peor caso, con el
 * mismo selector de abajo al centro que /works (DevDataToggle). En producción siempre
 * son los reales.
 */
import { readDataMode, WORST_EMAIL } from './worst-case';

export interface SoftwareItem {
  code: string;
  name: string;
  level: number;
}

export interface SoftwareGroup {
  name: string;
  items: SoftwareItem[];
  /** lo próximo a aprender: casilla punteada, sin nivel */
  next?: boolean;
}

export interface Polaroid {
  src: string;
  caption: string;
  alt: string;
}

export interface LogEntry {
  when: string;
  title: string;
  role: string;
  text: string;
}

export interface Channel {
  label: string;
  href: string;
  detail: string;
  external: boolean;
}

export interface AboutData {
  software: SoftwareGroup[];
  technical: string[];
  soft: string[];
  tags: string[];
  polaroids: Polaroid[];
  log: LogEntry[];
  achievements: { big: string; text: string }[];
  channels: Channel[];
}

const DEMO: AboutData = {
  /* grouped by level (self-assessed, 0–100): set them in this file */
  software: [
    {
      name: 'Daily stack',
      items: [
        { code: 'Re', name: 'React', level: 90 },
        { code: 'Js', name: 'JavaScript (ES6+)', level: 90 },
        { code: 'Tw', name: 'Tailwind CSS', level: 85 },
        { code: 'Np', name: 'npm & Node modules', level: 85 },
        { code: 'Ts', name: 'TypeScript', level: 80 },
        { code: 'Gt', name: 'Git · GitHub', level: 80 },
        { code: 'Vc', name: 'Vercel', level: 80 },
      ],
    },
    {
      name: 'Comfortable with',
      items: [
        { code: 'No', name: 'Node.js', level: 70 },
        { code: 'Nx', name: 'Next.js', level: 65 },
        { code: 'Ex', name: 'Express.js', level: 65 },
        { code: 'Fb', name: 'Firebase', level: 60 },
        { code: 'Dk', name: 'Docker', level: 50 },
        { code: 'Hg', name: 'Mercurial', level: 50 },
      ],
    },
  ],
  technical: ['React & Next.js apps', 'REST APIs with Node.js + Express', 'TypeScript, npm & Vite tooling', 'Deploys on Vercel · Docker'],
  soft: ['Clear communicator', 'Self-taught and curious', 'Owns projects end to end', 'Comfortable with teams and clients'],
  /* interests and hobbies, in brackets */
  tags: [
    'Creative coding',
    'WebGL & shaders',
    'UI animation',
    'Game art',
    'Arcane',
    'League of Legends',
    'Video games',
    'Volleyball',
    'CrossFit',
    'Physics',
    'Computers & machines',
  ],
  polaroids: [
    { src: '/works/thumbs/web-xamwell-0.webp', caption: 'XamWell · online store', alt: 'Home page of the XamWell online store: product cards and the headline “Crea sin límites”' },
    { src: '/works/thumbs/web-reset-0.webp', caption: 'Reset · interactive portfolio', alt: 'Reset Studio portfolio: big white headline on a black textured background' },
    { src: '/works/thumbs/web-aura-0.webp', caption: 'Aura · multi-page web app', alt: 'Aura web app: the word AURA in huge letters over a dark photo' },
  ],
  log: [
    {
      when: '2025 — now',
      title: 'XamWell',
      role: 'Co-founder · web developer',
      text: 'Built the online store in React + TypeScript with Firebase data and Mercado Pago checkout; also lead the brand and 3D product design.',
    },
    {
      when: '2023 — 2025',
      title: 'South',
      role: 'Animator · AI operator',
      text: 'Worked on the company website and wrote JavaScript to generate procedural visuals for campaigns; built node-based ComfyUI workflows.',
    },
    {
      when: '3 years',
      title: 'Freelance',
      role: 'Motion designer',
      text: 'Motion graphics for General Motors, Johnnie Walker and Diageo, managing projects from brief to delivery.',
    },
    {
      when: '2022 — 2026',
      title: 'Escuela Da Vinci',
      role: 'Multimedia Design degree',
      text: 'JavaScript, SQL and PHP; final thesis built in React. Graduated in August 2026 with a 9.45/10 average.',
    },
  ],
  achievements: [
    { big: '5', text: 'React apps live on Vercel, from e-commerce to WebGL.' },
    { big: '9.45', text: 'average at Escuela Da Vinci, with a React thesis project.' },
    { big: '2025', text: 'Co-founded XamWell and built its online store.' },
  ],
  channels: [
    { label: 'Email', href: 'mailto:tomy.wopell@gmail.com', detail: 'tomy.wopell@gmail.com', external: false },
    { label: 'GitHub', href: 'https://github.com/Wopell', detail: 'Wopell', external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tomy-powell', detail: 'tomy-powell', external: true },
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
    { src: '/works/thumbs/salta-promo-0.webp', caption: 'Northwind Industries Holdings · animación 2D para redes sociales', alt: 'Fotograma de una animación' },
    { src: '/works/thumbs/falta-este-archivo.webp', caption: 'J · 3D', alt: 'Fotograma que no existe' },
    { src: '/works/thumbs/postpro-0.webp', caption: "Seán O'Brien-Ó Súilleabháin & Asociados · posproducción", alt: 'Fotograma de un collage' },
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
