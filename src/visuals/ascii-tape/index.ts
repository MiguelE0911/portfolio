import { createAsciiPiece } from '@/lib/ascii/piece';
import type { VisualModule } from '@/lib/visuals/types';
import { recorder } from '@/stores/recorder';
import { COLUMNS, deckFrame, ROWS, START, stepDeck } from './deck';

/** Grabadora del formulario de contacto: escribir es grabar. */
export const mount: VisualModule['mount'] = ({ host, quality }) => {
  const label = host.closest<HTMLElement>('visual-stage')!.dataset['ready'] ?? '';
  // Un borrador recuperado aparece ya grabado, sin animarse.
  const { used, strokes } = recorder.get();
  let state = { ...START, used, strokes };
  return createAsciiPiece({
    host,
    columns: COLUMNS,
    rows: ROWS,
    fps: quality === 'full' ? 24 : 12,
    frame: () => deckFrame(state, label),
    advance: (delta) => void (state = stepDeck(state, recorder.get(), delta)),
  });
};
