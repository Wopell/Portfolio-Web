/**
 * ¿Lo último que usó la persona fue el teclado? Lo que se dispara con teclas no se anima:
 * quien navega así repite mucho y la animación solo le agrega espera. El mouse y el dedo
 * vuelven a animar.
 */
let keyboard = false;

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', () => (keyboard = true), true);
  window.addEventListener('pointerdown', () => (keyboard = false), true);
}

export const byKeyboard = () => keyboard;
