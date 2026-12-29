import { createSheet } from '../compose';
import type { Score } from '../types';

/**
 * Psicodelia suave: acordes de séptima que flotan, un bajo que canta por debajo y una
 * batería relajada. Al final todo se retira y vuelve el acorde del principio.
 */
export function vuelto(): Score {
  const { notes, chord, line, play } = createSheet('vuelto');
  // Raíz del bajo y acorde, uno por compás.
  const harmony = [
    { root: 41, upper: [60, 64, 67, 69] },
    { root: 43, upper: [59, 62, 65, 69] },
    { root: 40, upper: [59, 62, 64, 67] },
    { root: 45, upper: [60, 64, 67, 71] },
  ] as const;

  for (let bar = 0; bar < 16; bar++) {
    const at = bar * 4;
    const { root, upper } = harmony[bar % 4]!;
    const full = bar >= 4 && bar < 14;

    chord('keys', upper, at, 3.4, 0.34, { strum: 0.03, pan: -0.2 });
    if (full) chord('keys', upper.slice(1, 3), at + 2.5, 1.2, 0.2, { pan: 0.25 });
    if (bar % 2 === 0) chord('strings', [upper[0], upper[2]], at, 8.2, 0.16, { pan: 0.3 });

    play('bass', root, at, 1.4, 0.5);
    if (bar >= 2 && bar < 15) {
      play('bass', root + 12, at + 1.5, 0.5, 0.32);
      play('bass', root + 7, at + 2.5, 1.2, 0.38);
    }
    if (full) {
      play('kick', 0, at, 0.3, 0.4);
      play('kick', 0, at + 2.5, 0.3, 0.26);
      for (const beat of [1, 3]) play('snare', 0, at + beat, 0.3, 0.17, 0.1);
      for (const beat of [0.5, 1.5, 2, 3.5]) play('hat', 0, at + beat, 0.1, 0.07, -0.3);
    }
  }
  // Frases breves que se alejan, con aire entre una y otra.
  for (const [bar, phrase] of [
    [5, [76, 74, 71]],
    [9, [72, 74, 79]],
    [13, [76, 71, 72]],
  ] as const) {
    line(
      'guitar',
      bar * 4 + 1,
      [
        [phrase[0], 0, 1],
        [phrase[1], 1, 1.5],
        [phrase[2], 2.5, 4],
      ],
      0.34,
      0.4,
    );
  }
  return { bpm: 80, beats: 64, space: 0.5, brightness: 4800, notes };
}
