/** Medidas del disco (viewBox de 240) y del brazo (viewBox de 300 × 200). */
export const GROOVES = { inner: 48, outer: 114 } as const;

export const ALBUM = { width: 300, height: 200 } as const;
/** Radio del disco dentro del álbum y su centro, en el borde derecho de la portada. */
const DISC = { x: 200, y: 100, radius: 96 } as const;
export const PIVOT = { x: 288, y: 14 } as const;
export const ARM_LENGTH = 110;

const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/** Giro del brazo, en grados, desde la vertical. En reposo queda fuera del disco. */
export const ARM_REST = -11;

/** Giro para que la aguja toque el disco: 0 es el primer surco y 1 el último. */
export function armAngle(progress: number): number {
  const amount = Math.max(0, Math.min(1, progress));
  const { inner, outer } = GROOVES;
  const radius = ((outer - 2 - (outer - inner) * amount) / 120) * DISC.radius;
  const [dx, dy] = [DISC.x - PIVOT.x, DISC.y - PIVOT.y];
  const reach = Math.hypot(dx, dy);
  // Teorema del coseno en el triángulo eje, centro y aguja.
  const opening = Math.acos(
    (reach ** 2 + ARM_LENGTH ** 2 - radius ** 2) / (2 * reach * ARM_LENGTH),
  );
  return toDegrees(Math.atan2(dy, dx) - opening) - 90;
}

/** Dónde queda la aguja, en el viewBox del álbum. */
export function stylus(angle: number) {
  const radians = ((angle + 90) * Math.PI) / 180;
  return {
    x: PIVOT.x + Math.cos(radians) * ARM_LENGTH,
    y: PIVOT.y + Math.sin(radians) * ARM_LENGTH,
  };
}

/** Banda bajo un radio del disco (0 a 120), o -1. La primera es la exterior, como en un LP. */
export function bandAt(radius: number, bands: number): number {
  const { inner, outer } = GROOVES;
  if (radius < inner || radius > outer) return -1;
  return Math.min(bands - 1, Math.floor(((outer - radius) / (outer - inner)) * bands));
}
