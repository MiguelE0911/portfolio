import { rowsFor, toChar, type AsciiFrame } from '@/lib/ascii/engine';

export const COLUMNS = 60;
export const ROWS = rowsFor(COLUMNS);

export interface Point {
  /** De 0 a 1 dentro de la portada. */
  x: number;
  y: number;
}

/** Ruido fijo por celda: el borde de la transformación avanza irregular. */
const grain = (column: number, row: number) => {
  const value = Math.sin(column * 12.9898 + row * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

/**
 * Fotograma de la portada en caracteres. `progress` va de 0 (vectorial) a 1 (todo ASCII) y
 * se extiende desde `origin`; las celdas aún no alcanzadas quedan transparentes.
 */
export function coverFrame(
  brightness: ArrayLike<number>,
  progress: number,
  origin: Point,
  time: number,
  pointer?: Point,
  columns = COLUMNS,
  rows = ROWS,
): AsciiFrame {
  const frame: AsciiFrame = { base: [], accent: [], background: [] };
  const reach = progress * 1.75;
  for (let row = 0; row < rows; row++) {
    const cells = new Uint8Array(columns);
    let line = '';
    for (let column = 0; column < columns; column++) {
      const x = (column + 0.5) / columns;
      const y = (row + 0.5) / rows;
      const distance = Math.hypot(x - origin.x, y - origin.y) + grain(column, row) * 0.3;
      if (progress <= 0 || distance > reach) {
        line += ' ';
        continue;
      }
      cells[column] = 1;
      const wave = 0.82 + 0.18 * Math.sin(x * 9 + y * 6 - time * 2.4);
      const glow = pointer
        ? Math.exp(-(((x - pointer.x) ** 2 + (y - pointer.y) ** 2) / 0.015)) * 0.45
        : 0;
      const texture = grain(column, row) > 0.86 ? 0.12 : 0;
      line += toChar(Math.max(brightness[row * columns + column]! * wave, texture) + glow);
    }
    frame.base.push(line);
    frame.background!.push(cells);
  }
  return frame;
}
