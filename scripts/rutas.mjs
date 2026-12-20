#!/usr/bin/env node
/**
 * rutas.mjs — después de `vite build`, deja un index.html en cada ruta de la app.
 *
 * El servidor no conoce las rutas de la app: con su archivo, /works y /about responden 200
 * (bueno para buscadores) y cualquier otra cae en 404.html. /works tiene su propio código y
 * sus estilos: los pide junto con los principales. Lo usan Vercel (vercel.json) y GitHub
 * Pages (.github/workflows/pages.yml).
 */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const html = readFileSync('dist/index.html', 'utf8');
// «/assets/» con dominio propio, «/Portfolio-Web/assets/» en GitHub Pages
const base = html.match(/src="([^"]*\/assets\/)/)[1];
const files = readdirSync('dist/assets').filter((f) => f.startsWith('WorksPage-'));
const js = files.find((f) => f.endsWith('.js'));
const css = files.find((f) => f.endsWith('.css'));

copyFileSync('dist/index.html', 'dist/404.html');
for (const route of ['works', 'about']) mkdirSync(`dist/${route}`, { recursive: true });
copyFileSync('dist/index.html', 'dist/about/index.html');
writeFileSync(
  'dist/works/index.html',
  html.replace('</head>', `  <link rel="modulepreload" crossorigin href="${base}${js}">\n    <link rel="stylesheet" crossorigin href="${base}${css}">\n  </head>`)
);
