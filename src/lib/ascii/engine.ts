/**
 * Motor ASCII. Un `Sampler` decide qué hay en cada celda; el motor lo convierte en texto.
 * Las mismas filas sirven para la versión estática (HTML en el build) y la animada (Canvas).
 */
export interface Cell {
  /** Intensidad de 0 (vacío) a 1 (máxima). */
  value: number;
  /** Dibuja la celda con el color de acento. */
  accent?: boolean;
}

/** `x` e `y` van de -1 a 1, con (0, 0) en el centro. `time` está en segundos. */
export type Sampler = (x: number, y: number, time: number) => Cell;

export const RAMP = ' .:-=+*#%@';
/** Proporción ancho/alto aproximada de un carácter monoespaciado. */
export const CELL_ASPECT = 0.6;

export function toChar(value: number, ramp = RAMP): string {
  const index = Math.round(Math.min(1, Math.max(0, value)) * (ramp.length - 1));
  return ramp[index]!;
}

/** Filas necesarias para que la cuadrícula se vea cuadrada. */
export const rowsFor = (columns: number) => Math.round(columns * CELL_ASPECT);

export interface AsciiFrame {
  base: string[];
  accent: string[];
  /** Celdas que llevan fondo, por fila: `1` si lo lleva. */
  background?: Uint8Array[];
}

/** Sin `rows`, la cuadrícula es cuadrada. */
export function renderFrame(
  sampler: Sampler,
  columns: number,
  time: number,
  rows = rowsFor(columns),
): AsciiFrame {
  const frame: AsciiFrame = { base: [], accent: [] };
  for (let row = 0; row < rows; row++) {
    let base = '';
    let accent = '';
    for (let col = 0; col < columns; col++) {
      const cell = sampler(((col + 0.5) / columns) * 2 - 1, ((row + 0.5) / rows) * 2 - 1, time);
      const char = toChar(cell.value);
      base += cell.accent ? ' ' : char;
      accent += cell.accent ? char : ' ';
    }
    frame.base.push(base);
    frame.accent.push(accent);
  }
  return frame;
}
