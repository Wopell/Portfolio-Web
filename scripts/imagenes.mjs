/**
 * imagenes.mjs — bajar, comparar y comprimir las imágenes que traen sync-youtube.mjs y
 * sync-redes.mjs. Cada pieza queda en public/works/<red>/<id>-0.webp (portada) y -1, -2…
 * (fotogramas), con su miniatura en public/works/thumbs/<red>/.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const UA = 'Mozilla/5.0 (portfolio sync)';

export const get = (url, init = {}) =>
  fetch(url, { signal: AbortSignal.timeout(20000), ...init, headers: { 'User-Agent': UA, 'Accept-Language': 'es', ...init.headers } });

/** baja una imagen; devuelve cuánto pesa, o 0 si no existe */
export async function download(url, file, init) {
  const r = await get(url, init);
  if (!r.ok) return 0;
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 2000) return 0; // YouTube devuelve un gris chico cuando no existe
  writeFileSync(file, buf);
  return buf.length;
}

export function size(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  const [w, h] = (r.stdout || '').trim().split(',').map(Number);
  return { w: w || 0, h: h || 0 };
}

/** huella de la imagen: 32×18 grises */
const print = (file, crop) => {
  const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-vf', `${crop ? `${crop},` : ''}scale=32:18,format=gray`, '-frames:v', '1', '-f', 'rawvideo', '-']);
  return r.stdout;
};
/** saca los fotogramas repetidos y los lisos (todo negro, todo blanco) */
export function distinct(files, crop) {
  const kept = [];
  for (const file of files) {
    const p = print(file, crop);
    if (!p.length) continue;
    const mean = p.reduce((a, b) => a + b, 0) / p.length;
    const spread = Math.sqrt(p.reduce((a, b) => a + (b - mean) ** 2, 0) / p.length);
    const same = kept.some((k) => k.p.reduce((a, b, i) => a + Math.abs(b - p[i]), 0) / p.length < 4);
    // la portada (la primera) queda siempre
    if (!kept.length || (spread > 6 && !same)) kept.push({ file, p });
  }
  return kept.map((k) => k.file);
}

function webp(input, output, filter) {
  // -q:v y no -quality: hay versiones de ffmpeg que ignoran -quality y dejan la imagen pixelada
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', input, '-vf', filter, '-c:v', 'libwebp', '-q:v', '82', output]);
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
}

/** guarda las imágenes de una pieza y devuelve sus rutas públicas. `trim` recorta un 0,75 % de
 *  cada lado: los fotogramas de un video a veces traen una línea de otro color en el borde */
export function save(red, id, files, { crop, trim = false, thumbWidth = 960 } = {}) {
  const full = path.join(ROOT, 'public/works', red);
  const thumbs = path.join(ROOT, 'public/works/thumbs', red);
  mkdirSync(full, { recursive: true });
  mkdirSync(thumbs, { recursive: true });
  remove(red, id);
  const pre = [crop, trim && 'crop=iw*0.985:ih*0.985'].filter(Boolean).map((c) => `${c},`).join('');
  return files.map((file, i) => {
    const name = `${id}-${i}.webp`;
    webp(file, path.join(full, name), `${pre}scale='min(1600,iw)':-2`);
    webp(file, path.join(thumbs, name), `${pre}scale='min(${thumbWidth},iw)':-2`);
    return `/works/${red}/${name}`;
  });
}

export function remove(red, id) {
  for (const dir of ['public/works', 'public/works/thumbs'])
    for (let i = 0; i < 5; i++) rmSync(path.join(ROOT, dir, red, `${id}-${i}.webp`), { force: true });
}
