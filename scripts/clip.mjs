#!/usr/bin/env node
/**
 * clip.mjs — corta el clip corto y sin audio que muestra una pieza en la galería, en su ficha y
 * en el cierre de /works.
 *
 *   node scripts/clip.mjs <pieza> <video> <inicio> <segundos> [--hd]
 *   node scripts/clip.mjs yt-UxOEqviCo44 "C:/…/naldo.mp4" 14.1 6.7 --hd
 *
 * <pieza> es su id en youtube-works.json. <video> tiene que ser el original del mismo video que
 * está publicado: el clip muestra lo que se ve en la red, no otra versión. Conviene que empiece
 * y termine en un corte. --hd suma la versión grande, para las piezas que pasan en el cierre
 * (PREFERRED, en Finale.tsx).
 *
 * Necesita ffmpeg. Escribe:
 *   public/works/clips/<pieza>.mp4      540 px de lado corto (720 las cuadradas)
 *   public/works/clips/<pieza>-hd.mp4   1280×720
 *   src/data/clips.json                 qué piezas tienen clip y cuáles también el grande
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './imagenes.mjs';

const args = process.argv.slice(2).filter((a) => a !== '--hd');
const HD = process.argv.includes('--hd');
const [id, src, from, secs] = args;
if (!id || !src || !(Number(from) >= 0) || !(Number(secs) > 0)) {
  console.error('Uso: node scripts/clip.mjs <pieza> <video> <inicio> <segundos> [--hd]');
  process.exit(1);
}

const DIR = path.join(ROOT, 'public/works/clips');
const DATA = path.join(ROOT, 'src/data/clips.json');
mkdirSync(DIR, { recursive: true });

/** el lado corto a `short` px, hasta 30 cuadros por segundo, listo para empezar antes de bajar entero */
function cut(out, short, crf, max) {
  const side = `if(eq(iw,ih),720,${short})`;
  const scale = `scale=w='if(gt(iw,ih),-2,${side})':h='if(gt(iw,ih),${side},-2)':flags=lanczos:out_color_matrix=bt709`;
  const r = spawnSync(
    'ffmpeg',
    // prettier-ignore
    ['-v', 'error', '-y', '-ss', from, '-t', secs, '-i', src, '-an', '-map_metadata', '-1', '-map_chapters', '-1',
     '-vf', `${scale},format=yuv420p`, '-fpsmax', '30', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow',
     '-crf', String(crf), '-maxrate', max, '-bufsize', max, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
     '-movflags', '+faststart', out],
    { encoding: 'utf8' }
  );
  if (r.status !== 0) {
    console.error(`[clip] ${id}: ffmpeg falló\n${r.stderr || r.error}`);
    process.exit(1);
  }
  console.log(`[clip] ${path.basename(out)} ${Math.round(statSync(out).size / 1024)} KB`);
}

cut(path.join(DIR, `${id}.mp4`), 540, 30, '700k');
if (HD) cut(path.join(DIR, `${id}-hd.mp4`), 720, 28, '1600k');

// la lista sale de lo que hay en la carpeta: borrar un clip alcanza para sacarlo
const files = readdirSync(DIR).filter((f) => f.endsWith('.mp4'));
const ids = files.filter((f) => !f.endsWith('-hd.mp4')).map((f) => f.slice(0, -4));
const clips = Object.fromEntries(ids.sort().map((c) => [c, { hd: files.includes(`${c}-hd.mp4`) }]));
writeFileSync(DATA, `${JSON.stringify(clips, null, 2)}\n`);
