import { onTick } from '@/lib/ticker';
import { readToken } from '@/lib/visuals/theme';
import type { VisualInstance } from '@/lib/visuals/types';
import { createAsciiCanvas } from './canvas';
import type { AsciiFrame } from './engine';

interface PieceOptions {
  host: HTMLElement;
  columns: number;
  rows?: number;
  fps: number;
  frame: () => AsciiFrame;
  /** Avanza la animación. Omítelo si el movimiento lo lleva otro reloj. */
  advance?: (delta: number) => void;
}

/** Une lienzo, colores y reloj: lo común a las piezas ASCII que ocupan todo su `Stage`. */
export function createAsciiPiece(options: PieceOptions) {
  const { host, columns, rows, fps, frame, advance } = options;
  let stop: (() => void) | undefined;
  const draw = () => surface.draw(frame());
  const surface = createAsciiCanvas(host, columns, () => queueMicrotask(draw), rows);

  const refreshTheme = () => {
    surface.setColors(readToken('text'), readToken('accent'));
    draw();
  };
  const pause = () => {
    stop?.();
    stop = undefined;
  };
  refreshTheme();

  return {
    draw,
    pause,
    resume() {
      if (!advance) return;
      stop ??= onTick((delta) => {
        advance(delta);
        draw();
      }, fps);
    },
    refreshTheme,
    destroy() {
      pause();
      surface.destroy();
    },
  } satisfies VisualInstance & { draw: () => void };
}
