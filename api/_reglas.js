/**
 * _reglas.js — cómo se lee un video del canal de YouTube. Lo usan la sincronización
 * (scripts/sync-youtube.mjs) y la función que busca lo nuevo en el sitio publicado
 * (api/nuevos.js), así un video entra igual por los dos lados. También en DIRECTION.md.
 *
 *   «… - W [Wopell]»   trabajo
 *   «… - DV [Wopell]»  universidad
 *   sin ninguna        proyecto personal: aparece en «Todo» y en su disciplina
 */

const fold = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const hashtags = (s) => [...fold(s).matchAll(/#([\p{L}\p{N}_]+)/gu)].map((m) => m[1]);

/* lo que el título o la descripción no dicen, o dicen abreviado */
export const AJUSTES = {
  // el nombre completo, como se lee en el video
  K6phtXPDcH8: { title: 'Jornada de Lubricación y Confiabilidad' },
  SpoDc1mFZ_U: { title: 'Reunión LDB', client: 'La Roche-Posay', cover: 2 },
  // «Proyecto académico realizado en 2023 en la Universidad Da Vinci» (su post de Instagram)
  tfRHVnwxeH4: { origin: 'universidad' },
  // otra portada: 1, 2 o 3, los fotogramas que saca YouTube del principio, el medio y el final
  FRHJLqG003U: { cover: 1 },
  PCSUEZ2ZALM: { cover: 2 },
};

/* marcas que se reconocen en el título (las de la tira de clientes y alguna más) */
const BRANDS = [
  ['Guinness'], ['Naldo'], ['Balanz'], ['Footy'], ['Cremolatti', /\bcremolatt?i\b/i], ['Yoy'], ['Elemento'],
  ['Dr. Lantos Lab', /\b(?:dr\.? )?lantos(?: lab)?\b/i], ['Banco Macro'], ['Betterfly'], ['Salta Cautiva'], ['Master Metrics'],
  ['Buen Dólar', /\bbuen d[oó]lar\b/i], ['La Roche-Posay', /\bla roche[- ]posay\b/i], ['Diageo'], ['Puma'], ["L'Oréal", /\bl['’]?or[eé]al\b/i],
  ['General Motors'], ['Chevrolet'], ['Telecom'], ['Mugler'], ['Johnnie Walker'], ['Gillette'], ['Smirnoff'], ['Buenbit', /\bbuen ?bit\b/i],
  ['Wegovy'], ['Livian'], ['Simplicity'], ['Amaze'], ['Contagram'], ['Pascual Toso'], ['Mayma'], ['South'],
].map(([name, re]) => ({ name, re: re ?? new RegExp(`\\b${name}\\b`, 'i') }));

const ANIMATION = 'category-animation';
const THREE_D = 'category-3d-art';
const AI = 'category-ia';
const POST = 'category-post-production';

/* un hashtag manda; si no hay, el rol de la descripción («… as the animator»); si no, el título */
const TAGS = [
  { tags: ['animacion', 'animation', 'motion', '2d'], kind: 'Animación', category: ANIMATION },
  { tags: ['3d', 'render', 'blender'], kind: '3D', category: THREE_D },
  { tags: ['ia', 'ai'], kind: 'IA', category: AI },
  { tags: ['post', 'postpro', 'postproduccion', 'vfx'], kind: 'Post', category: POST },
];
const ROLES = [
  { re: /\bvfx|visual effects|efectos visuales|compositor/, kind: 'VFX', category: POST },
  { re: /\banimator|animador|motion/, kind: 'Animación', category: ANIMATION },
  { re: /\beditor\b/, kind: 'Edición', category: POST },
  { re: /\b3d\b|modeler|modelador/, kind: '3D', category: THREE_D },
];
const WORDS = [
  { re: /post ?pro|efectos visuales|\bvfx\b/, kind: 'Post', category: POST },
  { re: /\breel\b/, kind: 'Reel', category: ANIMATION },
  { re: /\brender\b|\b3d\b|blender/, kind: '3D', category: THREE_D },
  { re: /anima|after effects|parallax|motion|\blogo\b/, kind: 'Animación', category: ANIMATION },
];
const AI_TOOLS = /a1111|stable diffusion|midjourney|comfyui|\bkling\b|seedance|inteligencia artificial/;

/* la firma del final: «- W [Wopell]», «- [W] Wopell», «- DV», «- [ by Wopell ]»… */
const SIGN = /\s*[-–—]\s*\[?\s*(DV|W)\s*\]?\s*(?:\[?\s*(?:by\s+)?wopell\s*\]?)?\s*$/i;
const SIGN_PLAIN = /\s*[-–—]\s*\[\s*(?:by\s+)?wopell\s*\].*$/i;

function cleanTitle(raw) {
  let t = raw
    .replace(SIGN, '')
    .replace(SIGN_PLAIN, '')
    .replace(/^\s*wopell\s*[-–—:]\s*/i, '')
    .replace(/#[\p{L}\p{N}_]+/gu, '')
    .replace(/([\p{L}]{3,})(20\d\d)\b/gu, '$1 $2') // «Spot2024»
    .replace(/ ll$/, ' II') // «Efectos Visuales ll», con eles
    .replace(/\s{2,}/g, ' ')
    .trim();
  return t || raw.trim();
}

const capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/* un título entero en mayúsculas grita; las siglas («SOG», «ICBC YOY») quedan como están */
const calm = (t) => (t === t.toUpperCase() && t.split(' ').length > 2 ? capital(t.toLowerCase()) : t);

/** título y descripción de un video → los datos de la pieza */
export function readVideo({ id, title: raw, description = '' }) {
  const tags = hashtags(`${raw} ${description}`);
  const fix = AJUSTES[id] ?? {};
  const sign = raw.match(SIGN)?.[1]?.toUpperCase();
  const origin = fix.origin ?? (sign === 'W' ? 'trabajo' : sign === 'DV' ? 'universidad' : '');

  let title = cleanTitle(raw);
  const brand = origin === 'universidad' ? undefined : BRANDS.find((b) => b.re.test(title));
  // «GUINNESS SOG»: la marca ya va arriba, en el cliente
  const rest = brand && title.search(brand.re) === 0 ? title.replace(brand.re, '').replace(/^[\s:–—-]+/, '') : '';
  if (rest) title = rest;

  const text = fold(`${title} ${description}`);
  const tagged = TAGS.filter((c) => c.tags.some((t) => tags.includes(t)));
  const role = ROLES.find((r) => r.re.test(fold(description).match(/\bas (?:the|an?) [^.\n]*/)?.[0] ?? ''));
  const word = WORDS.find((w) => w.re.test(fold(title))) ?? WORDS.find((w) => w.re.test(fold(description)));
  const found = tagged.length ? tagged : [role ?? word].filter(Boolean);
  const categories = found.map((c) => c.category);
  if (!tagged.length && AI_TOOLS.test(text)) categories.push(AI);

  const client =
    fix.client ??
    description.match(/^\s*cliente\s*:\s*(.+?)\s*$/im)?.[1] ??
    (origin === 'universidad' ? 'Escuela Da Vinci' : (brand?.name ?? (/\bsouth\b/.test(text) ? 'South' : origin === 'trabajo' ? '' : 'Proyecto personal')));

  return {
    hidden: tags.includes('oculto'),
    origin,
    client,
    title: fix.title ?? capital(calm(title)),
    kind: found[0]?.kind ?? 'Video',
    categories: [...new Set(categories)],
    cover: fix.cover ?? 0,
  };
}

/* ── feed público del canal (los 15 más nuevos, sin claves) ── */

export const CHANNEL = 'UC1g54OYAb-7f9DloizE9zyA'; // youtube.com/@wopellart
export const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL}`;
export const BEHANCE_FEED = 'https://www.behance.net/feeds/user?username=tomypowell';

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const pick = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`));
  return m ? decode(m[1].trim()).trim() : '';
};

export const parseFeed = (xml) =>
  xml
    .split('<entry>')
    .slice(1)
    .map((e) => ({ id: pick(e, 'yt:videoId'), title: pick(e, 'title'), published: pick(e, 'published'), description: pick(e, 'media:description') }))
    .filter((v) => v.id);

/** proyectos de Behance, de su feed público */
export const parseBehance = (xml) =>
  xml
    .split('<item>')
    .slice(1)
    .map((e) => {
      const url = pick(e, 'link');
      const description = pick(e, 'description');
      return {
        id: url.match(/gallery\/(\d+)/)?.[1] ?? '',
        url,
        title: pick(e, 'title'),
        published: new Date(pick(e, 'pubDate')).toISOString(),
        // el nombre del archivo de la portada; el tamaño va en la ruta
        cover: description.match(/\/projects\/\d+\/([\w.]+)/)?.[1] ?? '',
        // «nace como un proyecto universitario de branding», dice la lámina de Shippo
        university: url.includes('/250376521/') || /universitari|acad[eé]mic|facultad/i.test(description),
      };
    })
    .filter((p) => p.id && p.cover);
