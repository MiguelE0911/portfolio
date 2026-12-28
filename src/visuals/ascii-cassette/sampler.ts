import { CELL_ASPECT, type Cell, type Sampler } from '@/lib/ascii/engine';

export const COLUMNS = 96;
export const ROWS = 41;
export const START = { yaw: -0.55, pitch: 0.3 };

/** Medias dimensiones del casete. */
const [W, H, D] = [1, 0.64, 0.12];
const CAMERA = 5.5;
const ZOOM = 1.22;
const HUB = { x: 0.42, y: -0.03, radius: 0.125 };

/** Evita dividir entre cero cuando un rayo es paralelo a una cara. */
const TINY = 1e-9;

const EMPTY: Cell = { value: 0 };
const LETTERS = {
  A: ['.##.', '#..#', '####', '#..#', '#..#'],
  B: ['###.', '#..#', '###.', '#..#', '###.'],
};

/** Dibujo de una cara en sus coordenadas: `u` a la derecha y `v` hacia abajo. */
function face(u: number, v: number, reel: number, side: 'A' | 'B'): Cell {
  const au = Math.abs(u);
  const av = Math.abs(v);
  if (Math.hypot(au - 0.92, av - 0.56) < 0.035) return { value: 1 };

  // Pieza inferior, por donde asoma la cinta.
  if (v > 0.4) {
    const edge = 0.7 - (v - 0.4) * 0.35;
    if (Math.abs(au - edge) < 0.022 || (v < 0.44 && au < edge)) return { value: 0.95 };
    if (au < edge && Math.hypot(au - 0.42, v - 0.54) < 0.04) return EMPTY;
    return { value: au < edge ? 0.45 : 0.22 };
  }

  // Ventana: carretes dentados y cinta enrollada entre ellos.
  if (au < 0.66 && Math.abs(v - HUB.y) < 0.18) {
    const dx = au - HUB.x;
    const dy = v - HUB.y;
    const radius = Math.hypot(dx, dy);
    if (radius < HUB.radius) {
      const angle = Math.atan2(dy, u - Math.sign(u) * HUB.x);
      const tooth = radius > 0.06 && Math.cos(6 * (angle - reel)) > 0.25;
      return tooth ? { value: 1, accent: true } : EMPTY;
    }
    if (radius < HUB.radius + 0.035) return { value: 1 };
    if (au < 0.22) {
      if (au > 0.195 || Math.abs(dy) > 0.11) return { value: 0.95 };
      // Queda más cinta en el carrete izquierdo.
      return { value: u < 0.05 ? 0.5 : 0.15 };
    }
    return { value: 0.1 };
  }

  // Etiqueta.
  if (au < 0.86 && v > -0.54 && v < 0.33) {
    const [column, row] = [Math.floor((u + 0.8) / 0.045), Math.floor((v + 0.49) / 0.052)];
    if (column >= 0 && column < 4 && row >= 0 && row < 5) {
      return LETTERS[side][row]![column] === '#' ? { value: 1, accent: true } : { value: 0.12 };
    }
    if (v > -0.5 && v < -0.25 && u > -0.55) {
      return Math.floor((v + 0.5) / 0.055) % 2 ? { value: 0.65 } : { value: 0.1 };
    }
    if (v > 0.19)
      return { value: side === 'A' || Math.floor((u + 1) * 12) % 2 ? 0.9 : 0.45, accent: true };
    return { value: 0.65 };
  }
  return { value: 0.22 };
}

/**
 * Casete en 3D: por cada celda se lanza un rayo contra una caja girada y se dibuja el punto
 * donde toca. `yaw` y `pitch` giran la caja; `reel`, los carretes. Todo en radianes.
 */
export function cassetteSampler(yaw: number, pitch: number, reel: number): Sampler {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  // De la escena al casete: deshace la inclinación y luego el giro.
  const toLocal = (x: number, y: number, z: number) => {
    const ty = y * cp + z * sp;
    const tz = -y * sp + z * cp;
    return [x * cy - tz * sy, ty, x * sy + tz * cy] as const;
  };
  const [ox, oy, oz] = toLocal(0, 0, -CAMERA);
  const [lx, ly, lz] = toLocal(-0.45, -0.6, -0.66);
  const height = ROWS / (COLUMNS * CELL_ASPECT);

  // Esta función corre unas 4000 veces por fotograma: evita crear listas u objetos.
  return (x, y) => {
    const sceneX = x * ZOOM;
    const sceneY = y * ZOOM * height;
    const tilted = -sceneY * sp + CAMERA * cp;
    const dx = sceneX * cy - tilted * sy || TINY;
    const dy = sceneY * cp + CAMERA * sp || TINY;
    const dz = sceneX * sy + tilted * cy || TINY;
    // Entrada y salida del rayo en cada pareja de planos.
    const nearX = -ox / dx - W / Math.abs(dx);
    const nearY = -oy / dy - H / Math.abs(dy);
    const nearZ = -oz / dz - D / Math.abs(dz);
    const farZ = -oz / dz + D / Math.abs(dz);
    const near = Math.max(nearX, nearY, nearZ);
    const far = Math.min(-ox / dx + W / Math.abs(dx), -oy / dy + H / Math.abs(dy), farZ);
    if (near > far) return EMPTY;

    const px = ox + dx * near;
    const py = oy + dy * near;
    const onFace = near === nearZ;
    const normal = onFace
      ? -Math.sign(dz) * lz
      : near === nearX
        ? -Math.sign(dx) * lx
        : -Math.sign(dy) * ly;
    const light = 0.72 + 0.4 * Math.max(0, normal);
    if (!onFace) return { value: 0.5 * light };

    const front = dz > 0;
    const cell = face(front ? px : -px, py, front ? reel : -reel, front ? 'A' : 'B');
    if (cell.value === 0) {
      // Hueco del carrete: se ve a través solo si el rayo sale por el otro lado.
      const qx = ox + dx * farZ;
      const qy = oy + dy * farZ;
      const through = Math.hypot(Math.abs(qx) - HUB.x, qy - HUB.y) < HUB.radius;
      return through ? EMPTY : { value: 0.12 };
    }
    return { value: Math.max(0.1, cell.value * light), accent: cell.accent ?? false };
  };
}
