import type { Cell, Sampler } from '@/lib/ascii/engine';

export const COLUMNS = 68;

const EMPTY: Cell = { value: 0 };

/** Distancia al borde de un rectángulo redondeado: negativa por dentro. */
function box(x: number, y: number, cx: number, cy: number, w: number, h: number, r: number) {
  const dx = Math.abs(x - cx) - w + r;
  const dy = Math.abs(y - cy) - h + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function reel(x: number, y: number, turn: number): Cell | undefined {
  const radius = Math.hypot(x, y);
  if (radius > 0.17) return undefined;
  if (radius > 0.135) return { value: 0.9, accent: true };
  if (radius < 0.035) return EMPTY;
  const spoke = Math.cos(3 * (Math.atan2(y, x) - turn)) > 0.35;
  return spoke ? { value: 0.8, accent: true } : { value: 0.12 };
}

/** Walkman con casete y audífonos. `turn` es el giro de los carretes, en radianes. */
export const walkmanSampler: Sampler = (x, y, turn) => {
  // Audífonos: diadema y almohadillas.
  if (y < 0.04) {
    const band = Math.hypot(x, (y + 0.3) * 1.05);
    if (y < -0.3 && band > 0.6 && band < 0.665) return { value: 0.7 };
    const pad = box(Math.abs(x), y, 0.63, -0.2, 0.11, 0.16, 0.08);
    if (pad < 0) return pad > -0.045 ? { value: 0.85 } : { value: 0.55, accent: true };
  }
  // Cable: baja de la almohadilla derecha y entra por un costado.
  const cable = 0.86 + 0.05 * Math.sin(y * 9);
  if (y > -0.12 && y < 0.36 && Math.abs(x - cable) < 0.02) return { value: 0.4 };
  if (Math.abs(y - 0.36) < 0.028 && x > 0.72 && x < 0.88) return { value: 0.5 };

  // Teclas sobre la carcasa.
  if (y > 0.05 && y < 0.105 && x > -0.6 && x < 0.2) {
    return (x + 0.6) % 0.2 < 0.15 ? { value: 0.75 } : EMPTY;
  }

  const body = box(x, y, 0, 0.53, 0.73, 0.42, 0.08);
  if (body > 0) return EMPTY;
  if (body > -0.035) return { value: 0.9 };

  const casing = box(x, y, 0, 0.5, 0.56, 0.27, 0.06);
  if (casing > 0) {
    // Franja de color bajo la ventana.
    if (y > 0.83 && y < 0.88 && Math.abs(x) < 0.56) return { value: 0.7, accent: true };
    return { value: 0.22 };
  }
  if (casing > -0.03) return { value: 0.65 };

  const spool = reel(x + 0.27, y - 0.5, turn) ?? reel(x - 0.27, y - 0.5, turn);
  if (spool) return spool;
  // Cinta enrollada: más a la izquierda que a la derecha.
  if (Math.hypot(x + 0.27, y - 0.5) < 0.23 || Math.hypot(x - 0.27, y - 0.5) < 0.19) {
    return { value: 0.45 };
  }
  return Math.abs(y - 0.7) < 0.02 ? { value: 0.4 } : EMPTY;
};
