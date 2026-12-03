/**
 * dev.ts — content for the developer landing (`/`). English, short, built to be skimmed
 * by a recruiter in under a minute. Developer-first: React / Next.js on the front,
 * Node.js + Express on the back, shipped on Vercel.
 * Live URLs point to the Vercel deployments of each project.
 */

export const PROFILE = {
  name: 'Tomy Powell',
  role: 'Frontend Developer',
  email: 'tomy.wopell@gmail.com',
  github: 'https://github.com/Wopell',
  linkedin: 'https://www.linkedin.com/in/tomy-powell',
  cv: '/cv/Tomy_Powell_CV.pdf',
};

export const FACTS: { label: string; value: string }[] = [
  { label: 'Frontend', value: 'React · Next.js · TypeScript' },
  { label: 'Backend', value: 'Node.js · npm · Express.js' },
  { label: 'Ship & tools', value: 'Vercel · Docker · Git · Mercurial' },
  { label: 'Based in', value: 'Buenos Aires · remote · English B2+' },
];

export interface DevProject {
  name: string;
  kind: string;
  summary: string;
  stack: string[];
  image: string;
  live: string;
  /** GitHub repo; left out when the code is not public */
  code?: string;
}

export const PROJECTS: DevProject[] = [
  {
    name: 'XamWell',
    kind: 'E-commerce · live store',
    summary: 'Online store for my 3D printing brand: product catalog, user accounts, Firestore data and Mercado Pago checkout.',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Firebase', 'Mercado Pago'],
    image: '/dev/xamwell.webp',
    live: 'https://tomypowell-xamwell.vercel.app',
    code: 'https://github.com/Wopell/XamWell',
  },
  {
    name: 'ARKVA',
    kind: 'Studio website · concept project',
    summary: 'Site for a fictional architecture studio: filterable project gallery with detail modals and a cost calculator that pre-fills the contact form.',
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Motion'],
    image: '/dev/arkva.webp',
    live: 'https://tomypowell-arkva.vercel.app',
  },
  {
    name: 'Wopell',
    kind: 'Motion & 3D portfolio site',
    summary: 'WebGL2 shader planet whose orbits filter the gallery, GSAP ScrollTrigger scenes and lazy-loaded video loops.',
    stack: ['React 19', 'TypeScript', 'GSAP', 'WebGL2', 'd3-geo'],
    image: '/dev/wopell.webp',
    live: 'https://tomypowell.vercel.app/motion',
    code: 'https://github.com/Wopell/Portfolio-Web',
  },
  {
    name: 'Reset Portfolio',
    kind: 'Interactive site · thesis project',
    summary: 'Magnetic scroll, a 149-frame scroll-driven image sequence, physics-based UI and ES/EN i18n.',
    stack: ['React', 'TypeScript', 'Vite', 'Motion', 'Matter.js'],
    image: '/dev/reset.webp',
    live: 'https://tomypowell-reset-portfolio.vercel.app',
    code: 'https://github.com/Wopell/Reset-Portfolio',
  },
  {
    name: 'Aura Web',
    kind: 'Multi-page web app',
    summary: 'Twelve routes with React Router (nine pages plus three legal pages), page transitions and a bilingual (EN/ES) content layer built with React Context.',
    stack: ['React', 'React Router', 'TypeScript', 'Tailwind CSS', 'Motion'],
    image: '/dev/aura.webp',
    live: 'https://tomypowell-aura-web.vercel.app',
    code: 'https://github.com/Wopell/Aura-web',
  },
];

/** chips drawn solid in the Stack section */
export const STACK_HIGHLIGHT = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Express.js'];

export const STACK: { group: string; items: string[] }[] = [
  {
    group: 'Frontend',
    items: ['React', 'Next.js', 'TypeScript', 'JavaScript (ES6+)', 'Tailwind CSS', 'React Router', 'HTML5 & CSS3'],
  },
  { group: 'Backend', items: ['Node.js', 'Express.js', 'npm & node_modules', 'REST APIs', 'Firebase'] },
  { group: 'Deploy & tools', items: ['Vercel', 'Docker', 'Git & GitHub', 'Mercurial', 'Vite', 'Netlify'] },
];

export interface Job {
  when: string;
  role: string;
  org: string;
  text: string;
}

export const EXPERIENCE: Job[] = [
  {
    when: '2025 — Now',
    role: 'Co-founder & web developer',
    org: 'XamWell',
    text: 'Built the company’s online store end to end: React + TypeScript front, Firebase data and Mercado Pago payments.',
  },
  {
    when: '2023 — 2025',
    role: 'Animator & AI operator',
    org: 'South',
    text: 'Worked on the company website and wrote JavaScript to generate procedural visuals for campaigns.',
  },
  {
    when: '3 years',
    role: 'Freelance motion designer',
    org: 'Agencies & brands',
    text: 'Before moving into development: motion graphics for General Motors, Johnnie Walker and Diageo.',
  },
  {
    when: '2022 — 2026',
    role: 'Multimedia Design degree',
    org: 'Escuela Da Vinci',
    text: 'Programming in JavaScript, SQL and PHP; React thesis project. Graduated with a 9.45/10 average.',
  },
];
