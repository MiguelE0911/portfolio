import { renderFrame } from '@/lib/ascii/engine';
import { createAsciiPiece } from '@/lib/ascii/piece';
import { readLevels } from '@/lib/sound';
import { approach } from '@/lib/spin';
import type { VisualModule } from '@/lib/visuals/types';
import { playing } from '@/stores/player';
import { BARS, COLUMNS, equalizerSampler, levelsAt, ROWS } from './sampler';

/** Barras de la melodía que suena. En silencio se simulan, y suben cerca del puntero. */
export const mount: VisualModule['mount'] = ({ host, quality }) => {
  let time = 0;
  let energy = playing.get() ? 1 : 0;
  let pointer: number | undefined;
  const levels = levelsAt(0, energy);
  const sampler = equalizerSampler(levels);

  const piece = createAsciiPiece({
    host,
    columns: COLUMNS,
    rows: ROWS,
    fps: quality === 'full' ? 20 : 12,
    frame: () => renderFrame(sampler, COLUMNS, 0, ROWS),
    advance(delta) {
      time += delta;
      energy = approach(energy, playing.get() ? 1 : 0, 3, delta);
      (readLevels(BARS) ?? levelsAt(time, energy)).forEach((level, bar) => {
        const lift = pointer === undefined ? 0 : Math.exp(-(((bar - pointer) / 2.2) ** 2));
        levels[bar] = approach(levels[bar]!, Math.max(level, lift), 14, delta);
      });
    },
  });

  const move = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    pointer = ((event.clientX - box.left) / box.width) * BARS - 0.5;
  };
  const leave = () => (pointer = undefined);
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerleave', leave);

  return {
    ...piece,
    destroy() {
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      piece.destroy();
    },
  };
};
