import { renderFrame } from '@/lib/ascii/engine';
import { createAsciiPiece } from '@/lib/ascii/piece';
import { approach } from '@/lib/spin';
import type { VisualModule } from '@/lib/visuals/types';
import { COLUMNS, walkmanSampler } from './sampler';

/** Al señalarlo avanza rápido; al tocarlo se pausa o vuelve a sonar. */
export const mount: VisualModule['mount'] = ({ host, quality }) => {
  let turn = 0;
  let speed = 1.8;
  let paused = false;
  let hovered = false;

  const piece = createAsciiPiece({
    host,
    columns: COLUMNS,
    fps: quality === 'full' ? 20 : 12,
    frame: () => renderFrame(walkmanSampler, COLUMNS, turn),
    advance(delta) {
      speed = approach(speed, paused ? 0 : hovered ? 6 : 1.8, 5, delta);
      turn += speed * delta;
    },
  });

  const enter = (event: PointerEvent) => (hovered = event.pointerType === 'mouse');
  const leave = () => (hovered = false);
  const toggle = () => (paused = !paused);
  host.addEventListener('pointerenter', enter);
  host.addEventListener('pointerleave', leave);
  host.addEventListener('click', toggle);

  return {
    ...piece,
    destroy() {
      host.removeEventListener('pointerenter', enter);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('click', toggle);
      piece.destroy();
    },
  };
};
