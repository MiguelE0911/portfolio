import { createAsciiCanvas } from '@/lib/ascii/canvas';
import { renderFrame } from '@/lib/ascii/engine';
import { onTick } from '@/lib/ticker';
import { readToken } from '@/lib/visuals/theme';
import type { VisualModule } from '@/lib/visuals/types';
import { COLUMNS, recordSampler } from './sampler';

export const mount: VisualModule['mount'] = ({ host, quality }) => {
  let time = 0;
  let speed = 1;
  let stop: (() => void) | undefined;

  const draw = () => surface.draw(renderFrame(recordSampler, COLUMNS, time));
  const surface = createAsciiCanvas(host, COLUMNS, () => queueMicrotask(draw));
  const refreshTheme = () => {
    surface.setColors(readToken('text'), readToken('accent'));
    draw();
  };
  refreshTheme();

  // Al pasar el puntero o tocarlo, el disco se acelera y luego recupera su ritmo.
  const nudge = () => (speed = 4);
  host.addEventListener('pointerenter', nudge);
  host.addEventListener('pointerdown', nudge);

  const pause = () => {
    stop?.();
    stop = undefined;
  };

  return {
    pause,
    resume() {
      stop ??= onTick(
        (delta) => {
          speed += (1 - speed) * Math.min(1, delta * 1.5);
          time += delta * speed;
          draw();
        },
        quality === 'full' ? 24 : 12,
      );
    },
    refreshTheme,
    destroy() {
      pause();
      host.removeEventListener('pointerenter', nudge);
      host.removeEventListener('pointerdown', nudge);
      surface.destroy();
    },
  };
};
