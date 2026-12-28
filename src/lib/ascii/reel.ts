import type { Cell } from './engine';

const EMPTY: Cell = { value: 0 };
const TOOTH: Cell = { value: 1, accent: true };

/** Eje dentado de un carrete. `x` e `y` van de -1 a 1 dentro del eje. */
export function reelHub(x: number, y: number, turn: number): Cell {
  const tooth = Math.hypot(x, y) > 0.48 && Math.cos(6 * (Math.atan2(y, x) - turn)) > 0.25;
  return tooth ? TOOTH : EMPTY;
}
