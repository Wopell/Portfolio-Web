import { lazy, type ComponentType } from 'react';
import { useT } from './idioma';

/**
 * worksPage.tsx — /works en un archivo aparte (el planeta, el mapa, la galería y la placa son
 * un tercio del código): la intro y «Sobre mí» arrancan sin esperarlo.
 * La intro lo pide apenas tiene la primera foto, así que al terminar el zoom ya está.
 */
type WorksModule = { default: ComponentType };
let ready: WorksModule | undefined;

export const loadWorksPage = (): Promise<WorksModule> =>
  import('../components/WorksPage').then((m) => (ready = m));

/* Con cada publicación cambian los nombres de los archivos: una pestaña abierta de antes pide uno
   que ya no existe. Se recarga una vez y sigue con la versión nueva; si igual no llega (sin
   conexión), un aviso con salida en vez de la pantalla vacía */
const RELOADED = 'works-recarga';
const onFail = (): Promise<WorksModule> | WorksModule => {
  if (Date.now() - Number(sessionStorage.getItem(RELOADED) || 0) > 60_000) {
    sessionStorage.setItem(RELOADED, String(Date.now()));
    window.location.reload();
    return new Promise(() => {}); // la página se está yendo
  }
  return { default: LoadFailed };
};

function LoadFailed() {
  const t = useT();
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 text-center text-[#191510]">
      <h1 className="text-[2rem] leading-tight" style={{ fontFamily: "'Instrument Serif', serif" }}>
        {t('No se pudieron cargar los trabajos.', 'The works couldn’t be loaded.')}
      </h1>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center min-h-12 px-[26px] rounded-full bg-[#191510] text-[#f2efe6] text-base font-semibold cursor-pointer [transition:background-color_200ms_ease,scale_160ms_var(--arch-ease)] motion-safe:active:scale-[0.97] hover:bg-[#2f6f6b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f6f6b]"
      >
        {t('Probar de nuevo', 'Try again')}
      </button>
    </main>
  );
}

/* si ya está bajada se entrega en el momento (un «then» que responde ahí mismo): React no llega a
   mostrar el hueco de espera, que si aparece dura 300 ms como mínimo */
const now = (m: WorksModule) => ({ then: (ok: (m: WorksModule) => void) => ok(m) }) as unknown as Promise<WorksModule>;

export const WorksPage = lazy(() => (ready ? now(ready) : loadWorksPage().catch(onFail)));
