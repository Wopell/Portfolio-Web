import { useEffect, useState } from 'react';
import type { Work } from '../data/display-works';

/**
 * Lo que Tomy subió después de la última publicación del sitio. La función api/nuevos.js lee
 * los feeds del canal de YouTube y de Behance y devuelve solo lo que todavía no está guardado,
 * así un video nuevo aparece sin volver a publicar. Existe solo en Vercel (VITE_NUEVOS lo
 * prende en vercel.json); si no contesta, queda lo guardado.
 */
export function useNewWorks(): Work[] {
  const [works, setWorks] = useState<Work[]>([]);
  useEffect(() => {
    if (!import.meta.env.VITE_NUEVOS) return;
    const gone = new AbortController();
    fetch('/api/nuevos', { signal: gone.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => Array.isArray(list) && list.length && setWorks(list))
      .catch(() => {});
    return () => gone.abort();
  }, []);
  return works;
}
