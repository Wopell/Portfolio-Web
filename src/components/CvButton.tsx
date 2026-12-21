import { motion, useReducedMotion } from 'motion/react';
import { Download } from 'lucide-react';
import { CV } from '../data/cv';
import { useLang, useT } from '../lib/idioma';

/* mismas curvas que la navbar */
const UI_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * El CV para bajar, en el idioma del sitio, fijo arriba a la derecha en todas las páginas.
 * Lo más sutil posible (pedido de Tomy): la flecha de descarga y «CV», sin «descargar», en una
 * píldora blanca de 44px de alto como la casita de la navbar, con su hover (tinta) y su
 * press (0.97); con mouse la flecha baja 2px. Quien usa lector de pantalla oye
 * «Descargar CV (PDF)».
 * - Desde 640px va en la fila de la navbar, a la altura de la casita.
 * - Más angosto no entra al lado de las pestañas: va justo debajo de la navbar, sobre el
 *   borde derecho.
 */
export default function CvButton() {
  const reduce = useReducedMotion();
  const t = useT();
  const cv = CV[useLang()];
  return (
    <motion.a
      href={cv.href}
      download={cv.file}
      aria-label={t('Descargar CV (PDF)', 'Download CV (PDF)')}
      initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-8px)' }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, transform: 'translateY(0px)' }}
      transition={{ duration: 0.25, ease: UI_OUT }}
      whileTap={reduce ? undefined : { transform: 'scale(0.97)', transition: { duration: 0.16, ease: UI_OUT } }}
      className="cv-btn fixed right-3 top-[88px] sm:right-5 sm:top-[27px] md:right-7 md:top-[35px] flex items-center justify-center gap-1.5 h-11 pl-3.5 pr-4 rounded-full border border-black/10 bg-white/95 hover:bg-zinc-950 hover:text-white text-zinc-900 shadow-sm backdrop-blur-md transition-colors duration-200 ease-[ease] no-underline font-sans text-[0.875rem] font-semibold uppercase tracking-[0.08em]"
      style={{ zIndex: 'var(--z-nav, 100)' }}
    >
      <Download className="cv-btn__arrow" size={16} strokeWidth={2.2} aria-hidden="true" />
      CV
    </motion.a>
  );
}
