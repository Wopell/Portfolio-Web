#!/usr/bin/env node
/**
 * sync-redes.mjs — trae los proyectos de Behance y las publicaciones de Instagram.
 *
 *   node scripts/sync-redes.mjs            actualiza lo que cambió
 *   node scripts/sync-redes.mjs --refresh  además vuelve a bajar todas las imágenes
 *
 * Sin claves ni cuentas: lee lo que se ve sin iniciar sesión. Necesita ffmpeg. Escribe
 * src/data/redes-works.json y las imágenes en public/works/be/ y public/works/ig/.
 *
 * Behance: entran todos los proyectos, desde su feed público.
 * Instagram: entran las publicaciones de las últimas 12 cuyo texto dice qué son. Quedan afuera
 * las que solo tienen emojis (no habría con qué titularlas) y las que ya están en YouTube.
 * Instagram a veces le pide iniciar sesión a los servidores: este script se corre desde una
 * computadora. Si una red no responde, queda lo último guardado de esa red.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { BEHANCE_FEED, parseBehance } from '../api/_reglas.js';
import { ROOT, distinct, download, get, save, size } from './imagenes.mjs';

const DATA = path.join(ROOT, 'src/data/redes-works.json');
const REFRESH = process.argv.includes('--refresh');
const PROFILE = 'https://www.instagram.com/wopell.art/';

const ANIMATION = 'category-animation';
const THREE_D = 'category-3d-art';
const DESIGN = 'category-design';

/* Behance muestra el proyecto como una sola lámina larga: de ahí salen los otros momentos */
const BEHANCE_CROPS = {
  250376521: {
    url: 'https://mir-s3-cdn-cf.behance.net/project_modules/max_3840_webp/2b02a0250376521.6a26167004e20.png',
    crops: ['crop=1522:856:1230:5163', 'crop=1984:1115:0:3287'],
  },
};

/* Instagram: título y disciplina de cada publicación, según lo que cuenta su texto. Una que no
   esté acá entra con la primera frase de su texto */
const POSTS = {
  DZiYRjssxdb: { title: 'Hay un problema con los diseñadores', kind: 'Reel', categories: [] },
  ChIYmQ9u7Fj: { title: 'Shippo, animación del logo', kind: 'Animación', categories: [ANIMATION, DESIGN] },
  ChFt_fDPYpv: { title: 'Práctica de animación de texto', kind: 'Animación', categories: [ANIMATION] },
  'Cgzte-YOgO9': { title: 'Práctica en After Effects', kind: 'Animación', categories: [ANIMATION] },
  CaWDZkmMvEf: { title: 'Primera prueba de 3D en un video real', kind: '3D', categories: [THREE_D] },
  // ya están en el canal de YouTube: «Computadora Render» y «My First After Effects Project»
  'Dd9-jiPoxIu': null,
  DZl4z6NDiEJ: null,
};

const log = (...a) => console.log('[redes]', ...a);
const stored = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : [];
const kept = (id) => {
  const w = !REFRESH && stored.find((s) => s.id === id);
  return w && [w.image, ...w.frames].every((p) => existsSync(path.join(ROOT, 'public', p))) ? w : null;
};
const tmp = mkdtempSync(path.join(tmpdir(), 'redes-'));

async function behance() {
  const r = await get(BEHANCE_FEED);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const list = [];
  for (const p of parseBehance(await r.text())) {
    const id = `be-${p.id}`;
    let pics = kept(id);
    if (!pics) {
      const cover = path.join(tmp, `${id}.img`);
      const base = 'https://mir-s3-cdn-cf.behance.net/projects';
      if (!(await download(`${base}/original/${p.cover}`, cover)) && !(await download(`${base}/max_808/${p.cover}`, cover))) continue;
      const wide = "crop='min(iw,ih*16/9)':'min(ih,iw*9/16)'";
      const [image] = save('be', p.id, [cover], { crop: wide });
      const frames = [];
      const more = BEHANCE_CROPS[p.id];
      const sheet = path.join(tmp, `${id}-lamina.img`);
      if (more && (await download(more.url, sheet)))
        for (const [i, crop] of more.crops.entries()) {
          const [f] = save('be', `${p.id}-${i + 1}`, [sheet], { crop });
          frames.push(f);
        }
      pics = { image, frames };
    }
    list.push({
      id,
      url: p.url,
      published: p.published,
      origin: p.university ? 'universidad' : '',
      client: p.university ? 'Escuela Da Vinci' : 'Proyecto personal',
      title: p.title,
      kind: 'Diseño',
      categories: [DESIGN],
      image: pics.image,
      frames: pics.frames,
      ratio: '16/9',
      format: '',
      duration: '',
    });
  }
  return list;
}

async function instagram() {
  // lo mismo que recibe un navegador sin sesión
  const r = await get(PROFILE, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36',
      Accept: 'text/html',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Site': 'none',
    },
  });
  const html = await r.text();
  const block = [...html.matchAll(/<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('polaris_ordered_timeline_connection'));
  if (!block) throw new Error(`HTTP ${r.status}, sin publicaciones a la vista`);
  const nodes = [];
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (o.code && o.display_uri) nodes.push(o);
    else for (const v of Object.values(o)) walk(v);
  };
  walk(JSON.parse(block));

  const list = [];
  for (const n of nodes) {
    if (POSTS[n.code] === null) continue;
    const text = (n.caption?.text ?? '').trim();
    // «🐢.» no dice nada: sin palabras no hay título
    if (!/\p{L}{3}/u.test(text)) continue;
    const id = `ig-${n.code}`;
    let pics = kept(id);
    if (!pics) {
      const file = path.join(tmp, `${id}.jpg`);
      if (!(await download(n.display_uri, file)) || !distinct([file]).length) continue;
      const { w, h } = size(file);
      const ratio = w / h > 1.25 ? '16/9' : h / w > 1.25 ? '9/16' : '1/1';
      const [a, b] = ratio.split('/');
      const [image] = save('ig', n.code, [file], { crop: `crop='min(iw,ih*${a}/${b})':'min(ih,iw*${b}/${a})'`, trim: true });
      pics = { image, frames: [], ratio };
    }
    const first = text.split(/[.\n]/)[0].replace(/[^\p{L}\p{N}\s,;:¿?¡!()«»"'-]/gu, '').trim();
    const known = POSTS[n.code] ?? { title: first.slice(0, 80), kind: n.media_type === 2 ? 'Video' : 'Diseño', categories: n.media_type === 2 ? [] : [DESIGN] };
    const when = n.accessibility_caption?.match(/on (\w+ \d+, \d{4})/)?.[1];
    list.push({
      id,
      url: `https://www.instagram.com/${n.product_type === 'clips' || n.media_type === 2 ? 'reel' : 'p'}/${n.code}/`,
      published: n.taken_at ? new Date(n.taken_at * 1000).toISOString() : when ? new Date(`${when} UTC`).toISOString() : '',
      origin: '',
      client: 'Proyecto personal',
      ...known,
      image: pics.image,
      frames: pics.frames,
      ratio: pics.ratio,
      format: '',
      duration: '',
    });
  }
  return list;
}

try {
  const list = [];
  for (const [prefix, name, read] of [
    ['be-', 'Behance', behance],
    ['ig-', 'Instagram', instagram],
  ]) {
    const before = stored.filter((w) => w.id.startsWith(prefix));
    try {
      const now = await read();
      // las de Instagram que ya no están entre las 12 a la vista siguen en el portfolio
      const old = before.filter((w) => !now.some((x) => x.id === w.id) && (prefix === 'ig-' || !now.length));
      list.push(...now, ...old);
      log(`${name}: ${now.length} piezas`);
    } catch (e) {
      list.push(...before);
      log(`${name} no respondió (${e.message}); quedan las ${before.length} guardadas`);
    }
  }
  const out = `${JSON.stringify(list, null, 2)}\n`;
  if (existsSync(DATA) && readFileSync(DATA, 'utf8') === out) log('sin cambios');
  else writeFileSync(DATA, out);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
