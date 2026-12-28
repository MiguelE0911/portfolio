/**
 * Silueta de la marca de los Joestar, trazada a mano. No es una estrella regular: está
 * inclinada y sus puntas son finas y desiguales. Alterna punta y entrante.
 */
const OUTLINE = [
  [335, 55],
  [403, 155],
  [527, 92],
  [440, 250],
  [505, 360],
  [395, 300],
  [283, 450],
  [308, 258],
  [207, 212],
  [318, 190],
] as const;
const CENTER = [367, 252] as const;
const SCALE = 215;

/** Vértices de -1 a 1, con `y` hacia abajo. */
export const STAR = OUTLINE.map(
  ([x, y]) => [(x - CENTER[0]) / SCALE, (y - CENTER[1]) / SCALE] as const,
);

/** Distancia al borde: positiva dentro de la estrella y negativa fuera. */
export function starDepth(x: number, y: number): number {
  let inside = false;
  let nearest = Infinity;
  STAR.forEach(([ax, ay], i) => {
    const [bx, by] = STAR[(i + 1) % STAR.length]!;
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    const [ex, ey] = [bx - ax, by - ay];
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)));
    nearest = Math.min(nearest, Math.hypot(x - ax - ex * t, y - ay - ey * t));
  });
  return inside ? nearest : -nearest;
}
