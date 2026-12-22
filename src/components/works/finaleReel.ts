import type { Work } from '../../data/display-works';
import { whenScrollRests } from '../../lib/scrollRest';

/**
 * finaleReel — las piezas que pasan en la placa de contacto, una tras otra: el clip de cada una
 * de principio a fin. La que no tiene clip, o si el navegador no deja arrancar el video (ahorro
 * de batería), pasa sus momentos quietos. Acá solo se decide qué se ve; lo dibuja finaleGL.
 */

/** sin clip: cuánto queda cada momento */
const SHOT_MS = 2000;

type Source = HTMLVideoElement | HTMLImageElement;

export interface Reel {
  play(): void;
  pause(): void;
  destroy(): void;
}

const player = () => {
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.preload = 'auto';
  // Safari mira los atributos, no las propiedades
  v.setAttribute('muted', '');
  v.setAttribute('playsinline', '');
  return v;
};

/** decode(): se descomprime fuera del hilo de la página. null si no carga */
const open = (src: string) => {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img.decode().then(
    () => img,
    () => null
  );
};

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/**
 * `show`: poner esta imagen en la placa; `cut` = entra una pieza nueva sobre otra.
 * `onPiece`: qué pieza está en pantalla.
 */
export function createReel(pieces: Work[], show: (el: Source, cut: boolean) => void, onPiece: (i: number) => void): Reel {
  // en el teléfono, el mismo archivo de la galería: ya está bajado
  const small = window.matchMedia('(max-width: 639px)').matches;
  const clipOf = (w: Work) => (small ? w.clip : w.clipHd || w.clip);

  // dos reproductores que se turnan: mientras uno corre, el otro ya tiene la pieza siguiente
  const players = [player(), player()];
  const holds = [-1, -1];
  let turn = 0;
  let at = 0;
  let shown = -1;
  let blocked = false;
  let on = false;
  // cambia con cada arranque y cada pausa: lo que venía en camino de antes ya no cuenta
  let run = 0;
  let cancel = () => {};

  const load = (p: number, i: number) => {
    const src = clipOf(pieces[i]);
    if (!src || holds[p] === i) return;
    holds[p] = i;
    players[p].src = src;
  };
  const put = (el: Source) => {
    show(el, shown >= 0);
    if (shown !== at) onPiece(at);
    shown = at;
  };
  const prepareNext = () => {
    cancel = whenScrollRests(() => !blocked && load(1 - turn, (at + 1) % pieces.length));
  };

  const start = async () => {
    const mine = ++run;
    const v = players[turn];
    if (clipOf(pieces[at]) && !blocked) {
      load(turn, at);
      try {
        await v.play();
        if (mine !== run) return;
        if (shown !== at) put(v);
        if (pieces.length > 1) prepareNext();
        return; // sigue en «ended»
      } catch (e) {
        if (mine !== run) return; // se pausó antes de arrancar
        blocked = (e as DOMException).name === 'NotAllowedError';
      }
    }
    for (const src of [pieces[at].image, ...pieces[at].frames]) {
      const img = await open(src);
      if (mine !== run) return;
      if (img) {
        // una pieza nueva entra en bloques; sus momentos cambian en corte
        if (shown !== at) put(img);
        else show(img, false);
      }
      await wait(SHOT_MS);
      if (mine !== run) return;
    }
    advance();
  };

  const advance = () => {
    if (pieces.length > 1) {
      at = (at + 1) % pieces.length;
      turn = 1 - turn;
    }
    start();
  };
  const onEnded = (e: Event) => on && e.target === players[turn] && advance();
  players.forEach((v) => v.addEventListener('ended', onEnded));

  // al cambiar de app, el teléfono pausa el video: retoma al volver
  const onBack = () => on && !document.hidden && !blocked && clipOf(pieces[at]) && players[turn].paused && start();
  document.addEventListener('visibilitychange', onBack);

  // hasta que arranque, la portada de la primera
  let gone = false;
  open(pieces[0].image).then((img) => img && !gone && shown < 0 && show(img, false));

  return {
    play() {
      if (on) return;
      on = true;
      cancel = whenScrollRests(start);
    },
    pause() {
      on = false;
      run++;
      cancel();
      players[turn].pause();
    },
    destroy() {
      gone = true;
      on = false;
      run++;
      cancel();
      document.removeEventListener('visibilitychange', onBack);
      players.forEach((v) => {
        v.removeEventListener('ended', onEnded);
        v.pause();
        v.removeAttribute('src');
        v.load(); // suelta el decodificador
      });
    },
  };
}
