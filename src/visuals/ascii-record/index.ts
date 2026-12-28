import { renderFrame } from '@/lib/ascii/engine';
import { createAsciiPiece } from '@/lib/ascii/piece';
import { setCrackleRate } from '@/lib/crackle';
import { createSpin } from '@/lib/spin';
import type { VisualModule } from '@/lib/visuals/types';
import { COLUMNS, recordSampler } from './sampler';

const CRUISE = 1.6;

/** Disco del inicio: gira solo y se raya al arrastrarlo. */
export const mount: VisualModule['mount'] = ({ host, quality }) => {
  const fps = quality === 'full' ? 24 : 12;
  let angle = 0;
  const piece = createAsciiPiece({
    host,
    columns: COLUMNS,
    fps,
    frame: () => renderFrame(recordSampler, COLUMNS, angle),
  });
  const spin = createSpin({
    target: host,
    cruise: CRUISE,
    fps,
    onChange(next, velocity) {
      angle = next;
      setCrackleRate(velocity / CRUISE);
      piece.draw();
    },
  });

  return {
    pause() {
      spin.pause();
      setCrackleRate(1);
    },
    resume: spin.resume,
    refreshTheme: piece.refreshTheme,
    destroy() {
      spin.destroy();
      piece.destroy();
      setCrackleRate(1);
    },
  };
};
