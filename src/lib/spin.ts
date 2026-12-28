import { onTick } from './ticker';

/** Diferencia más corta entre dos ángulos, de -π a π. */
export function angleDelta(from: number, to: number): number {
  const delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) return delta - Math.PI * 2;
  if (delta < -Math.PI) return delta + Math.PI * 2;
  return delta;
}

/** Acerca `value` a `target` sin depender de los FPS. */
export const approach = (value: number, target: number, rate: number, delta: number) =>
  target + (value - target) * Math.exp(-rate * delta);

interface SpinOptions {
  /** Elemento que recibe el arrastre. El disco gira alrededor de su centro. */
  target: HTMLElement;
  /** Velocidad de crucero, en radianes por segundo. */
  cruise: number;
  fps: number;
  /** Recibe el ángulo y la velocidad, ambos en radianes. */
  onChange: (angle: number, velocity: number) => void;
}

const MAX_SPEED = 25;

/** Disco que gira solo, se raya al arrastrarlo y recupera su ritmo con inercia. */
export function createSpin({ target, cruise, fps, onChange }: SpinOptions) {
  let angle = 0;
  let velocity = cruise;
  let running = false;
  let drag: { id: number; last: number; turned: number } | undefined;
  let stop: (() => void) | undefined;

  function halt() {
    stop?.();
    stop = undefined;
  }
  function start() {
    if (!running) return;
    stop ??= onTick((delta) => {
      if (drag) {
        velocity = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, drag.turned / Math.max(delta, 0.004)));
        angle += drag.turned;
        drag.turned = 0;
      } else {
        velocity = approach(velocity, cruise, 2, delta);
        angle += velocity * delta;
        if (!cruise && Math.abs(velocity) < 0.02) {
          velocity = 0;
          halt();
        }
      }
      onChange(angle, velocity);
    }, fps);
  }

  const pointerAngle = (event: PointerEvent) => {
    const box = target.getBoundingClientRect();
    return Math.atan2(
      event.clientY - box.top - box.height / 2,
      event.clientX - box.left - box.width / 2,
    );
  };
  const down = (event: PointerEvent) => {
    if (event.button !== 0 || drag) return;
    drag = { id: event.pointerId, last: pointerAngle(event), turned: 0 };
    target.setPointerCapture(event.pointerId);
    start();
  };
  const move = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return;
    const now = pointerAngle(event);
    drag.turned += angleDelta(drag.last, now);
    drag.last = now;
  };
  const up = (event: PointerEvent) => {
    if (drag?.id === event.pointerId) drag = undefined;
  };
  target.addEventListener('pointerdown', down);
  target.addEventListener('pointermove', move);
  target.addEventListener('pointerup', up);
  target.addEventListener('pointercancel', up);

  return {
    resume() {
      running = true;
      start();
    },
    pause() {
      running = false;
      halt();
    },
    setCruise(value: number) {
      cruise = value;
      start();
    },
    destroy() {
      running = false;
      halt();
      target.removeEventListener('pointerdown', down);
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up);
      target.removeEventListener('pointercancel', up);
    },
  };
}
