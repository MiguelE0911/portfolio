import type { Sampler } from '@/lib/ascii/engine';

export const COLUMNS = 96;
export const ROWS = 8;
export const BARS = 32;

/** Altura de una barra, de 0 a 1. `energy` va de 0 (reposo) a 1 (disco puesto). */
export function barLevel(bar: number, time: number, energy: number): number {
  const beat = Math.max(0, Math.sin(time * 6.2 - bar * 0.12)) ** 3;
  const wave =
    0.5 +
    0.28 * Math.sin(time * 3.1 + bar * 0.9) +
    0.22 * Math.sin(time * 5.3 + bar * 2.3 + Math.sin(time));
  // Los graves, a la izquierda, golpean más.
  const bass = 1 - (bar / BARS) * 0.45;
  const active = Math.min(1, (0.15 + wave * 0.6 + beat * 0.35) * bass);
  const resting = 0.14 + 0.05 * Math.sin(time * 0.8 + bar * 0.5);
  return resting + (active - resting) * energy;
}

/** Barras a partir de sus alturas; la punta de cada una va en color de acento. */
export const equalizerSampler =
  (levels: ArrayLike<number>): Sampler =>
  (x, y) => {
    const column = Math.floor(((x + 1) / 2) * COLUMNS);
    if (column % 3 === 2) return { value: 0 };
    const height = Math.max(1, Math.round((levels[Math.floor(column / 3)] ?? 0) * ROWS));
    const row = Math.floor(((1 - y) / 2) * ROWS);
    if (row >= height) return { value: 0 };
    return row === height - 1 ? { value: 0.85, accent: true } : { value: 0.25 + row * 0.07 };
  };

export const levelsAt = (time: number, energy: number) =>
  Array.from({ length: BARS }, (_, bar) => barLevel(bar, time, energy));
