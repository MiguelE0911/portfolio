import { CELL_ASPECT, renderFrame, type AsciiFrame, type Cell } from '@/lib/ascii/engine';
import { reelHub } from '@/lib/ascii/reel';
import { approach } from '@/lib/spin';
import type { Recorder } from '@/stores/recorder';

export const COLUMNS = 74;
export const ROWS = 17;

export interface DeckState {
  /** Cinta en el carrete derecho, de 0 a 1. */
  used: number;
  /** Giro de los carretes, en radianes. */
  turn: number;
  speed: number;
  /** Nivel del vúmetro, de 0 a 1. */
  level: number;
  time: number;
  strokes: number;
  ready: boolean;
}

export const START: DeckState = {
  used: 0,
  turn: 0,
  speed: 0,
  level: 0,
  time: 0,
  strokes: 0,
  ready: false,
};

const PLAY_SPEED = 5;
const REWIND_SPEED = -22;

/** Avanza la grabadora hacia lo que pide el formulario. */
export function stepDeck(state: DeckState, goal: Recorder, delta: number): DeckState {
  const typed = goal.strokes !== state.strokes;
  const target = goal.ready ? 0 : goal.used;
  const gap = target - state.used;
  const rewinding = goal.ready && state.used > 0.004;
  // Cada tecla da un empujón; al borrar, la cinta retrocede.
  const push = rewinding ? REWIND_SPEED : typed ? (gap < -0.0001 ? -PLAY_SPEED : PLAY_SPEED) : 0;
  const speed = push || approach(state.speed, 0, 1.8, delta);
  return {
    used: approach(state.used, target, goal.ready ? 2.4 : 5, delta),
    turn: state.turn + speed * delta,
    speed: Math.abs(speed) < 0.02 ? 0 : speed,
    level: typed
      ? 0.65 + 0.35 * Math.abs(Math.sin(goal.strokes * 2.4))
      : approach(state.level, 0, 3.2, delta),
    time: state.time + delta,
    strokes: goal.strokes,
    ready: goal.ready,
  };
}

/** Coordenadas en filas: así un círculo se ve redondo. */
const WIDTH = COLUMNS * CELL_ASPECT;
const REEL = { x: 8.6, y: 7.6, flange: 7.2, hub: 1.9 } as const;
/** Radio de la cinta enrollada: el área, y no el radio, es lo que se reparte. */
export const packRadius = (share: number) =>
  Math.sqrt(2.6 ** 2 + (6.3 ** 2 - 2.6 ** 2) * Math.max(0, Math.min(1, share)));

const EMPTY: Cell = { value: 0 };
const METER = { from: 29, to: 45, rows: [6, 8] } as const;

function deckCell(state: DeckState, column: number, row: number): Cell {
  const [x, y] = [(column + 0.5) * CELL_ASPECT, row + 0.5];
  for (const side of [0, 1]) {
    const centerX = side ? WIDTH - REEL.x : REEL.x;
    const [dx, dy] = [x - centerX, y - REEL.y];
    const radius = Math.hypot(dx, dy);
    if (radius > REEL.flange + 0.45) continue;
    if (radius < REEL.hub) return reelHub(dx / REEL.hub, dy / REEL.hub, state.turn);
    if (radius < REEL.hub + 0.7) return { value: 1 };
    const pack = packRadius(side ? state.used : 1 - state.used);
    if (radius < pack) {
      // Un reflejo que gira hace visible el movimiento de la cinta.
      const shine = Math.cos(2 * (Math.atan2(dy, dx) - state.turn)) > 0.9;
      return { value: shine ? 0.75 : 0.45 };
    }
    return { value: radius > REEL.flange - 0.55 ? 0.6 : 0.1 };
  }

  // La cinta sale por debajo de cada carrete y pasa por el cabezal del centro.
  if (row === ROWS - 2 && x > REEL.x && x < WIDTH - REEL.x) return { value: 0.45 };
  if (row === ROWS - 3 && column > 33 && column < 40) return { value: 0.95 };

  const channel = (METER.rows as readonly number[]).indexOf(row);
  if (channel >= 0 && column >= METER.from && column < METER.to) {
    const at = (column - METER.from) / (METER.to - METER.from);
    const level = state.level * (channel ? 0.86 : 1);
    return at < level ? { value: 0.85, accent: true } : { value: 0.12 };
  }
  return EMPTY;
}

/** Escribe un rótulo sobre un fotograma ya dibujado. */
function stamp(frame: AsciiFrame, row: number, column: number, text: string, accent = false) {
  const put = (line: string, value: string) =>
    line.slice(0, column) + value + line.slice(column + value.length);
  const blank = ' '.repeat(text.length);
  frame.base[row] = put(frame.base[row]!, accent ? blank : text);
  frame.accent[row] = put(frame.accent[row]!, accent ? text : blank);
}

/** Fotograma completo. `label` es el rótulo de "listo" en el idioma de la página. */
export function deckFrame(state: DeckState, label: string): AsciiFrame {
  const frame = renderFrame(
    (x, y) =>
      deckCell(state, Math.floor(((x + 1) / 2) * COLUMNS), Math.floor(((y + 1) / 2) * ROWS)),
    COLUMNS,
    0,
    ROWS,
  );
  const recording = !state.ready && state.speed !== 0;
  const center = (text: string) => Math.round((COLUMNS - text.length) / 2);
  if (state.ready) stamp(frame, 3, center(label), label, true);
  else {
    const lit = recording && Math.sin(state.time * 7) > -0.4;
    stamp(frame, 3, center('* REC'), lit ? '* REC' : '  REC', recording);
  }
  const counter = String(Math.round(state.used * 999)).padStart(3, '0');
  stamp(frame, 11, center(counter), counter);
  return frame;
}
