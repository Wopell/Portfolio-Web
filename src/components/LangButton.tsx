import { motion, useReducedMotion } from 'motion/react';
import { setLang, useLang } from '../lib/idioma';

/* mismas curvas que la navbar */
const UI_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * El idioma, fijo arriba a la izquierda en todas las páginas: el espejo del CV (CvButton),
 * misma píldora y misma altura. Muestra los dos códigos, con el que está puesto en tinta;
 * un clic pasa al otro. Quien usa lector de pantalla lo oye en el idioma al que lleva.
 */
export default function LangButton() {
  const lang = useLang();
  const reduce = useReducedMotion();
  const other = lang === 'es' ? 'en' : 'es';
  return (
    <motion.button
      type="button"
      lang={other}
      onClick={() => setLang(other)}
      aria-label={other === 'en' ? 'ES EN: switch to English' : 'ES EN: cambiar a español'}
      initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-8px)' }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, transform: 'translateY(0px)' }}
      transition={{ duration: 0.25, ease: UI_OUT }}
      whileTap={reduce ? undefined : { transform: 'scale(0.97)', transition: { duration: 0.16, ease: UI_OUT } }}
      className="lang-btn fixed left-3 top-[88px] sm:left-5 sm:top-[27px] md:left-7 md:top-[35px] flex items-center justify-center gap-2 h-11 px-4 rounded-full border border-black/10 bg-white/95 hover:bg-zinc-950 text-zinc-900 hover:text-white shadow-sm backdrop-blur-md transition-colors duration-200 ease-[ease] cursor-pointer font-sans text-[0.875rem] font-semibold uppercase tracking-[0.08em]"
      style={{ zIndex: 'var(--z-nav, 100)' }}
    >
      {(['es', 'en'] as const).map((l) => (
        <span key={l} className={l === lang ? undefined : 'lang-btn__off'}>
          {l}
        </span>
      ))}
    </motion.button>
  );
}
