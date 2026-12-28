import type { Sampler } from '@/lib/ascii/engine';
import { starDepth } from '@/lib/joestar';

export const COLUMNS = 72;

const noise = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

/** Puntillismo: sólido a la derecha y abajo, más ralo a la izquierda, y polvo en el contorno. */
export const starSampler: Sampler = (x, y) => {
  const depth = starDepth(x, y);
  const grain = noise(x, y);
  if (depth < 0) return { value: grain > 0.8 && depth > -0.035 ? 0.12 : 0 };
  const shade = 0.72 + x * 0.35 + y * 0.08;
  const edge = Math.min(1, depth / 0.05);
  return { value: Math.max(0.14, shade * (0.7 + 0.3 * edge) - grain * 0.32) };
};
