import { approach } from './spin';

const MAX_PITCH = 1.1;
/** Radianes que gira el objeto al arrastrar de lado a lado de su contenedor. */
const REACH = 4;

interface OrbitOptions {
  target: HTMLElement;
  /** Giro propio, en radianes por segundo. */
  cruise: number;
  /** Ajusta el giro propio según el ángulo, por ejemplo para demorarse en las caras. */
  pace?: (yaw: number) => number;
  yaw: number;
  /** Inclinación a la que vuelve al soltarlo. */
  pitch: number;
}

/** Gira un objeto en dos ejes al arrastrarlo. El reloj lo pone quien llama a `advance`. */
export function createOrbit({ target, cruise, pace = () => 1, yaw, pitch }: OrbitOptions) {
  const rest = pitch;
  let velocity = cruise;
  let drag: { id: number; x: number; y: number; turned: number } | undefined;
  const controller = new AbortController();
  const { signal } = controller;

  target.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || drag) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, turned: 0 };
      target.setPointerCapture(event.pointerId);
    },
    { signal },
  );
  target.addEventListener(
    'pointermove',
    (event) => {
      if (drag?.id !== event.pointerId) return;
      const scale = REACH / target.clientWidth;
      drag.turned += (event.clientX - drag.x) * scale;
      pitch = Math.max(
        -MAX_PITCH,
        Math.min(MAX_PITCH, pitch - (event.clientY - drag.y) * scale * 0.7),
      );
      drag.x = event.clientX;
      drag.y = event.clientY;
    },
    { signal },
  );
  const release = (event: PointerEvent) => {
    if (drag?.id === event.pointerId) drag = undefined;
  };
  target.addEventListener('pointerup', release, { signal });
  target.addEventListener('pointercancel', release, { signal });

  return {
    advance(delta: number) {
      if (drag) {
        velocity = Math.max(-14, Math.min(14, drag.turned / Math.max(delta, 0.004)));
        yaw += drag.turned;
        drag.turned = 0;
      } else {
        // Conserva el sentido del último empujón.
        const speed = cruise * pace(yaw);
        velocity = approach(velocity, velocity < 0 ? -speed : speed, 1.6, delta);
        yaw += velocity * delta;
        pitch = approach(pitch, rest, 0.8, delta);
      }
      return { yaw, pitch };
    },
    destroy: () => controller.abort(),
  };
}
