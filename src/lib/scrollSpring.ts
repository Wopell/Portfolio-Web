import { useEffect } from 'react';
import { useScroll, useSpring } from 'motion/react';

/**
 * El resorte que le da inercia a lo que va atado al scroll: el zoom de la intro (Home.tsx),
 * la transición de CREATIVE (BlackHole.tsx) y la entrada de la placa de contacto (Finale.tsx).
 * La escena no salta con cada golpe de rueda: va unos cuadros detrás del scroll y lo alcanza
 * sin rebotar.
 */
export const SCROLL_SPRING = { damping: 30, stiffness: 160, mass: 0.8 };

/** El scroll de la página con esa inercia. Si la página salta (más de pantalla y media en un
 *  cuadro: teclado, un ancla, buscar en la página) la escena salta con ella: sin recorrer todo
 *  lo del medio, y sin dejar en blanco lo que sigue mientras llega. */
export function useSmoothScrollY() {
  const { scrollY } = useScroll();
  const smoothY = useSpring(scrollY, SCROLL_SPRING);
  useEffect(() => {
    let last = window.scrollY;
    smoothY.jump(last); // al entrar (o al volver con Atrás) arranca donde está la página
    return scrollY.on('change', (y) => {
      if (Math.abs(y - last) > window.innerHeight * 1.5) smoothY.jump(y);
      last = y;
    });
  }, [scrollY, smoothY]);
  return smoothY;
}
