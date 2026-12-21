/**
 * idioma.ts — el sitio en español o en inglés.
 * Cada texto se escribe con sus dos versiones juntas, así al cambiar una se ve la otra:
 *   en un componente   const t = useT();  t('Sobre mí', 'About me')
 *   en los datos       { es: 'Edición', en: 'Editing' }, y al mostrarlo t(dato)
 * Un dato escrito como texto simple (un nombre propio) es igual en los dos idiomas.
 *
 * Arranca en español. Recuerda lo que eligió cada visitante, y un enlace con `?lang=en` (o
 * `?lang=es`) abre directo en ese idioma: sirve para mandarle el sitio a alguien.
 */
import { useCallback, useSyncExternalStore } from 'react';

export type Lang = 'es' | 'en';
export type Txt = string | Record<Lang, string>;

const KEY = 'idioma';
const isLang = (v: string | null): v is Lang => v === 'es' || v === 'en';

const HEAD: Record<Lang, { title: string; description: string }> = {
  es: {
    title: 'Wopell // Portfolio Creativo',
    description: 'Portfolio de Tomy Powell (Wopell): animación, 3D, IA y postproducción. Buenos Aires.',
  },
  en: {
    title: 'Wopell // Creative Portfolio',
    description: 'Portfolio of Tomy Powell (Wopell): animation, 3D, AI and postproduction. Buenos Aires.',
  },
};

const save = (l: Lang) => {
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* sin memoria (bloqueada por el navegador): dura lo que dura la visita */
  }
};

const first = (): Lang => {
  const asked = new URLSearchParams(window.location.search).get('lang');
  if (isLang(asked)) {
    save(asked);
    return asked;
  }
  try {
    const kept = localStorage.getItem(KEY);
    if (isLang(kept)) return kept;
  } catch {
    /* sin memoria: español */
  }
  return 'es';
};

/* lo que está fuera de React: el idioma del documento (lectores de pantalla, traductor del
   navegador), el título de la pestaña y la descripción */
const dress = (l: Lang) => {
  document.documentElement.lang = l;
  document.title = HEAD[l].title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', HEAD[l].description);
};

let lang = first();
dress(lang);

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const setLang = (l: Lang) => {
  if (l === lang) return;
  lang = l;
  save(l);
  dress(l);
  // si se entró con ?lang=, la dirección acompaña (si no, al recargar volvía al otro)
  const url = new URL(window.location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', l);
    window.history.replaceState(window.history.state, '', url);
  }
  listeners.forEach((fn) => fn());
};

export const useLang = (): Lang => useSyncExternalStore(subscribe, () => lang);

/** `t('Sobre mí', 'About me')` o `t(dato)`: el texto en el idioma elegido */
export function useT() {
  const l = useLang();
  return useCallback(
    (es: Txt, en?: string): string => (typeof es !== 'string' ? es[l] : l === 'en' && en !== undefined ? en : es),
    [l]
  );
}
