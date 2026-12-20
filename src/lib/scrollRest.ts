/**
 * Corre algo cuando el scroll descansa (140 ms quieto), de a una cosa por vez.
 *
 * Es para arrancar videos: crear el decodificador de cada uno traba la página entre 50 y
 * 100 ms, y en pleno scroll eso se ve como un tirón. Quieta, no se nota: está el póster.
 * Si alguien scrollea sin parar, arranca igual al segundo y medio.
 */
const REST_MS = 140;
const MAX_WAIT_MS = 1500;
/** espacio entre una tarea y la siguiente, para que no caigan todas en el mismo cuadro */
const GAP_MS = 60;

type Job = { run: () => void; until: number };

let lastScroll = -Infinity;
let timer = 0;
const jobs: Job[] = [];

const tick = () => {
  timer = 0;
  if (!jobs.length) return;
  const now = performance.now();
  if (now - lastScroll >= REST_MS || now >= jobs[0].until) jobs.shift()!.run();
  if (jobs.length) timer = window.setTimeout(tick, GAP_MS);
};

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true });
}

/** devuelve cómo cancelarlo */
export function whenScrollRests(run: () => void): () => void {
  const job: Job = { run, until: performance.now() + MAX_WAIT_MS };
  jobs.push(job);
  if (!timer) timer = window.setTimeout(tick, 0);
  return () => {
    const i = jobs.indexOf(job);
    if (i >= 0) jobs.splice(i, 1);
  };
}
