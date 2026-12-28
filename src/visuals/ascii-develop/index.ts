import { createAsciiCanvas } from '@/lib/ascii/canvas';
import { CELL_ASPECT } from '@/lib/ascii/engine';
import { sampleBrightness, stretch } from '@/lib/ascii/image';
import { onTick } from '@/lib/ticker';
import { readToken } from '@/lib/visuals/theme';
import type { VisualModule } from '@/lib/visuals/types';
import { coverFrame } from '@/visuals/ascii-cover/reveal';

const COLUMNS = 56;
const SECONDS = 1.3;

/** La captura aparece en ASCII y se revela una sola vez, como una foto en el cuarto oscuro. */
export const mount: VisualModule['mount'] = async ({ host, quality }) => {
  const image = host.closest('visual-stage')!.querySelector('img')!;
  await image.decode();
  const rows = Math.round((COLUMNS * CELL_ASPECT * host.clientHeight) / host.clientWidth);
  // En una interfaz clara, los caracteres dibujan lo oscuro: texto, botones y bordes.
  const brightness = stretch(sampleBrightness(image, COLUMNS, rows)).map((value) => 1 - value);

  let progress = 1;
  let time = 0;
  let wait = 0.35;
  let stop: (() => void) | undefined;
  const draw = () =>
    surface.draw(coverFrame(brightness, progress, { x: 1, y: 1 }, time, undefined, COLUMNS, rows));
  const surface = createAsciiCanvas(host, COLUMNS, () => queueMicrotask(draw), rows);
  const refreshTheme = () => {
    const ink = readToken('sleeve-ink');
    surface.setColors(ink, ink, readToken('sleeve'));
    draw();
  };
  refreshTheme();

  const halt = () => {
    stop?.();
    stop = undefined;
  };
  return {
    pause: halt,
    resume() {
      if (!progress) return;
      stop ??= onTick(
        (delta) => {
          time += delta;
          wait -= delta;
          if (wait <= 0) progress = Math.max(0, progress - delta / SECONDS);
          draw();
          if (!progress) halt();
        },
        quality === 'full' ? 30 : 15,
      );
    },
    refreshTheme,
    destroy() {
      halt();
      surface.destroy();
    },
  };
};
