/**
 * nuevos.js — GET /api/nuevos: lo que se subió a YouTube o a Behance después de la última
 * publicación del sitio, ya leído con las reglas de siempre (_reglas.js) y con la forma de
 * Work (src/data/display-works.ts). Lo pide la galería (src/lib/nuevos.ts).
 *
 * La respuesta queda guardada media hora en la red de Vercel: YouTube se consulta, como mucho,
 * dos veces por hora. Si un feed no contesta, sale lo del otro; si no hay nada nuevo, [].
 */
import YOUTUBE from '../src/data/youtube-works.json' with { type: 'json' };
import REDES from '../src/data/redes-works.json' with { type: 'json' };
import { BEHANCE_FEED, FEED, parseBehance, parseFeed, readVideo } from './_reglas.js';

const UA = 'Mozilla/5.0 (compatible; portfolio-sync)';
const get = (url) => fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(6000) });

/* las portadas pasan por el propio sitio (rewrites de vercel.json) */
const thumb = (id, name) => `/yt/${id}/${name}.jpg`;
const exists = async (id, name) => {
  try {
    const r = await fetch(`https://i.ytimg.com/vi/${id}/${name}.jpg`, { method: 'HEAD', signal: AbortSignal.timeout(4000) });
    return r.ok;
  } catch {
    return false;
  }
};

/** las imágenes que YouTube ya tiene del video: los Shorts traen las suyas, verticales */
async function pictures(id, cover) {
  const [vertical, ...shorts] = await Promise.all(['oardefault', 'oar1', 'oar2', 'oar3'].map((n) => exists(id, n)));
  const short = vertical || shorts.some(Boolean);
  const names = short ? ['oardefault', 'oar1', 'oar2', 'oar3'] : ['maxresdefault', 'maxres1', 'maxres2', 'maxres3'];
  const ok = short ? [vertical, ...shorts] : await Promise.all(names.map((n) => exists(id, n)));
  const found = names.filter((_, i) => ok[i]);
  // recién subido, YouTube todavía no hizo las grandes: hqdefault está siempre
  if (!found.length) return { short, image: thumb(id, 'hqdefault'), frames: [] };
  const first = cover && ok[cover] ? names[cover] : found[0];
  return { short, image: thumb(id, first), frames: found.filter((n) => n !== first).map((n) => thumb(id, n)) };
}

async function videos() {
  const r = await get(FEED);
  if (!r.ok) throw new Error(`YouTube ${r.status}`);
  const known = new Set(YOUTUBE.map((w) => w.youtubeId));
  const fresh = parseFeed(await r.text()).filter((v) => !known.has(v.id));
  const list = await Promise.all(
    fresh.map(async (v) => {
      const { hidden, cover, ...rules } = readVideo(v);
      if (hidden) return null;
      const { short, image, frames } = await pictures(v.id, cover);
      return {
        id: `yt-${v.id}`,
        youtubeId: v.id,
        url: short ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`,
        published: v.published,
        ...rules,
        image,
        frames,
        ratio: short ? '9/16' : '16/9',
        format: '',
        duration: '',
      };
    })
  );
  return list.filter(Boolean);
}

async function projects() {
  const r = await get(BEHANCE_FEED);
  if (!r.ok) throw new Error(`Behance ${r.status}`);
  const known = new Set(REDES.map((w) => w.id));
  return parseBehance(await r.text())
    .map((p) => ({
      id: `be-${p.id}`,
      url: p.url,
      published: p.published,
      origin: p.university ? 'universidad' : '',
      client: p.university ? 'Escuela Da Vinci' : 'Proyecto personal',
      title: p.title,
      kind: 'Diseño',
      categories: ['category-design'],
      image: `/be/${p.cover}`,
      frames: [],
      ratio: '16/9',
      format: '',
      duration: '',
    }))
    .filter((p) => !known.has(p.id));
}

export default async function handler(req, res) {
  const results = await Promise.allSettled([videos(), projects()]);
  for (const r of results) if (r.status === 'rejected') console.error(r.reason?.message ?? r.reason);
  const failed = results.some((r) => r.status === 'rejected');
  // si una red no contestó, se vuelve a probar en cinco minutos
  res.setHeader('cache-control', `public, max-age=0, s-maxage=${failed ? 300 : 1800}, stale-while-revalidate=86400`);
  res.status(200).json(results.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])));
}
