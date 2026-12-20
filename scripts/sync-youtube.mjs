#!/usr/bin/env node
/**
 * sync-youtube.mjs — trae los videos del canal de YouTube al portfolio.
 *
 *   node scripts/sync-youtube.mjs            lee el canal y actualiza lo que cambió
 *   node scripts/sync-youtube.mjs --refresh  además vuelve a bajar todas las imágenes
 *
 * No necesita claves: usa el feed público del canal, que trae los 15 videos más nuevos.
 * Necesita ffmpeg. Cómo se lee cada video («- W», «- DV», hashtags…) está en api/_reglas.js.
 * Escribe:
 *   src/data/youtube-works.json             las piezas, con la forma de Work (display-works.ts)
 *   public/works/yt/<video>-0.webp          portada; -1, -2, -3: otros momentos del video
 *   public/works/thumbs/yt/<video>-N.webp   las mismas, para la grilla
 *
 * Las piezas ya guardadas se conservan aunque salgan del feed. Una se borra solo cuando
 * YouTube confirma que el video ya no es público. Si YouTube no responde, no se toca nada y
 * el script termina bien: el sitio se arma con lo último guardado.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { FEED, parseFeed, readVideo } from '../api/_reglas.js';
import { ROOT, distinct, download, get, remove, save, size } from './imagenes.mjs';

const DATA = path.join(ROOT, 'src/data/youtube-works.json');
const REFRESH = process.argv.includes('--refresh');
const log = (...a) => console.log('[youtube]', ...a);

/** un Short responde 200 en /shorts/<id>; un video común redirige */
async function isShort(id) {
  try {
    const r = await get(`https://www.youtube.com/shorts/${id}`, { method: 'HEAD', redirect: 'manual' });
    return r.status === 200;
  } catch {
    return false;
  }
}

/** duración y descripción, de la página del video */
async function watchPage(id) {
  try {
    const html = await (await get(`https://www.youtube.com/watch?v=${id}`)).text();
    const s = Number(html.match(/"lengthSeconds":"(\d+)"/)?.[1]);
    const description = JSON.parse(html.match(/"shortDescription":("(?:[^"\\]|\\.)*")/)?.[1] ?? 'null');
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const ss = String(s % 60).padStart(2, '0');
    return { duration: !s ? '' : h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`, description };
  } catch {
    return { duration: '', description: null };
  }
}

/** título público del video; 'gone' si ya no se puede ver; null si YouTube no contesta */
async function publicTitle(id) {
  try {
    const r = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
    if (r.ok) return { title: (await r.json()).title };
    return [401, 403, 404].includes(r.status) ? 'gone' : null;
  } catch {
    return null;
  }
}

/**
 * La portada y los otros momentos del video. YouTube saca tres fotogramas de cada uno:
 * maxres1-3 (1280×720) y, en los Shorts, oar1-3 en su proporción original.
 */
async function images(id, short, cover) {
  const tmp = mkdtempSync(path.join(tmpdir(), 'yt-'));
  const grab = async (name) => {
    const file = path.join(tmp, `${name}.jpg`);
    const bytes = await download(`https://i.ytimg.com/vi/${id}/${name}.jpg`, file);
    return bytes ? { file, bytes } : null;
  };
  try {
    let crop;
    let main = short ? await grab('oardefault') : await grab('maxresdefault');
    let rest = [];
    for (const n of [1, 2, 3]) rest.push(await grab(`${short ? 'oar' : 'maxres'}${n}`));
    if (short && !main && !rest.some(Boolean)) {
      // sin los verticales: el recorte al centro del horizontal, que trae franjas a los costados
      crop = 'crop=ih*9/16:ih';
      main = await grab('maxresdefault');
      rest = [];
      for (const n of [1, 2, 3]) rest.push(await grab(`maxres${n}`));
    }
    if (cover && rest[cover - 1]) main = rest[cover - 1];
    const others = rest.filter(Boolean);
    // sin portada propia todavía: el fotograma con más detalle
    main ??= [...others].sort((a, b) => b.bytes - a.bytes)[0];
    if (!main) {
      crop = 'crop=iw:iw*9/16'; // sd y hq vienen en 4:3 con franjas negras
      main = (await grab('sddefault')) ?? (await grab('hqdefault'));
    }
    if (!main) return null;
    const files = distinct([main, ...others.filter((o) => o !== main)].map((o) => o.file), crop);
    const { w, h } = size(files[0]);
    const ratio = !short ? '16/9' : crop || h / w > 1.25 ? '9/16' : '1/1';
    const [image, ...frames] = save('yt', id, files, { crop, trim: true, thumbWidth: short ? 540 : 960 });
    return { image, frames, ratio };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

const saved = (w) => !REFRESH && w?.frames && [w.image, ...w.frames].every((p) => existsSync(path.join(ROOT, 'public', p)));

async function main() {
  if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) return log('falta ffmpeg; queda lo último guardado');
  const stored = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : [];
  const byId = new Map(stored.map((w) => [w.youtubeId, w]));

  let feed;
  try {
    const r = await get(FEED);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    feed = parseFeed(await r.text());
  } catch (e) {
    return log(`no se pudo leer el canal (${e.message}); queda lo último guardado`);
  }
  log(`${feed.length} videos en el feed, ${stored.length} guardados`);

  // los guardados que ya no entran en el feed se vuelven a leer de a uno
  for (const w of stored) {
    if (feed.some((v) => v.id === w.youtubeId)) continue;
    const now = await publicTitle(w.youtubeId);
    if (now === 'gone') {
      remove('yt', w.youtubeId);
      log(`ya no es público, se quita: ${w.title}`);
    } else {
      const { description } = await watchPage(w.youtubeId);
      // si no contesta, queda como estaba
      feed.push(now && description !== null ? { id: w.youtubeId, title: now.title, published: w.published, description } : { id: w.youtubeId, keep: w });
    }
  }

  const list = [];
  for (const v of feed) {
    if (v.keep) {
      list.push(v.keep);
      continue;
    }
    const { hidden, cover, ...rules } = readVideo(v);
    if (hidden) {
      remove('yt', v.id);
      log(`oculto: ${v.title}`);
      continue;
    }
    const prev = byId.get(v.id);
    const short = prev ? prev.ratio !== '16/9' : await isShort(v.id);
    const pics = saved(prev) ? { image: prev.image, frames: prev.frames, ratio: prev.ratio } : await images(v.id, short, cover);
    if (!pics) {
      log(`sin imagen, se saltea: ${v.title}`);
      continue;
    }
    list.push({
      id: `yt-${v.id}`,
      youtubeId: v.id,
      url: short ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`,
      published: v.published,
      ...rules,
      ...pics,
      format: '',
      duration: prev?.duration || (await watchPage(v.id)).duration,
    });
  }

  list.sort((a, b) => b.published.localeCompare(a.published));
  const out = `${JSON.stringify(list, null, 2)}\n`;
  if (existsSync(DATA) && readFileSync(DATA, 'utf8') === out) return log('sin cambios');
  writeFileSync(DATA, out);
  log(`${list.length} piezas en src/data/youtube-works.json`);
}

main().catch((e) => {
  // un error inesperado no frena la publicación: el sitio sale con lo último guardado
  console.error('[youtube] error:', e);
  process.exitCode = 0;
});
