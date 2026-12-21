/**
 * entrada.ts — por dónde empieza una visita.
 * El sitio siempre arranca en la intro, también si alguien entra con un enlace directo a
 * /works (antes la salteaba y no quedaba forma visible de volver a ella). Quien ya la pasó en
 * esta pestaña y recarga, o vuelve con Atrás, sigue en los trabajos.
 */
const BASE = import.meta.env.BASE_URL;
const SEEN = 'intro-vista';

export const isWorksUrl = () => window.location.pathname === `${BASE}works`;

/* sin sessionStorage (bloqueado por el navegador) se cuenta como no vista: vuelve a la intro */
const introSeen = () => {
  try {
    return sessionStorage.getItem(SEEN) === '1';
  } catch {
    return false;
  }
};

export const markIntroSeen = () => {
  try {
    sessionStorage.setItem(SEEN, '1');
  } catch {
    /* sin memoria: una recarga en /works vuelve a la intro */
  }
};

/** Se llama una vez, antes de montar la app: así /works no llega a pintarse. */
export const startAtIntro = () => {
  if (!isWorksUrl()) return;
  const { search, hash } = window.location;
  // en desarrollo, los datos de prueba (?data=) se miran directo en /works
  if (import.meta.env.DEV && new URLSearchParams(search).has('data')) return;
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const comingBack = entry?.type === 'reload' || entry?.type === 'back_forward';
  if (comingBack && introSeen()) return;
  window.history.replaceState(null, '', BASE + search + hash);
};
