import { renderFrame } from '@/lib/ascii/engine';
import { createAsciiPiece } from '@/lib/ascii/piece';
import { createOrbit } from '@/lib/orbit';
import type { VisualModule } from '@/lib/visuals/types';
import { cassetteSampler, COLUMNS, ROWS, START } from './sampler';

/** Casete que gira solo y se puede arrastrar para verlo por ambos lados. */
export const mount: VisualModule['mount'] = ({ host, quality }) => {
  let view = START;
  let reel = 0;
  const orbit = createOrbit({
    target: host,
    cruise: 0.4,
    // De canto apenas se reconoce: pasa rápido por ahí.
    pace: (yaw) => 1 + 3 * Math.sin(yaw) ** 4,
    ...START,
  });
  const piece = createAsciiPiece({
    host,
    columns: COLUMNS,
    rows: ROWS,
    fps: quality === 'full' ? 24 : 12,
    frame: () => renderFrame(cassetteSampler(view.yaw, view.pitch, reel), COLUMNS, 0, ROWS),
    advance(delta) {
      view = orbit.advance(delta);
      reel += delta * 1.4;
    },
  });
  return {
    ...piece,
    destroy() {
      orbit.destroy();
      piece.destroy();
    },
  };
};
