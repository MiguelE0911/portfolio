/** Lado del viewBox de todas las portadas. */
export const COVER_SIZE = 240;

/** Los dos únicos colores de una portada: siguen al vinilo que elige el visitante. */
export const INK = 'currentColor';
export const SLEEVE = 'var(--sleeve)';

export const round = (value: number) => Number(value.toFixed(1));
export const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/** Punto a `radius` del centro. Los grados crecen en sentido horario desde la derecha. */
export function polar(cx: number, cy: number, radius: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180;
  return [round(cx + Math.cos(angle) * radius), round(cy + Math.sin(angle) * radius)] as const;
}

/** Generador pseudoaleatorio con semilla (mulberry32): misma semilla, mismo dibujo. */
export function createRandom(seed: string): () => number {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.codePointAt(0)!, 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
