import { createSheet } from '../compose';
import type { Score } from '../types';

/**
 * Metal lento y oscuro. Una guitarra limpia acecha sola; luego entran acordes graves y una
 * batería a medio tiempo. El segundo grado rebajado (sol sobre fa sostenido) da la tensión.
 */
export function kobra(): Score {
  const { notes, chord, line, play } = createSheet('kobra');
  // Raíz grave y las cuatro notas del arpegio, una armonía cada dos compases.
  const harmony = [
    { root: 42, picks: [54, 61, 66, 69] },
    { root: 38, picks: [57, 62, 66, 69] },
    { root: 43, picks: [55, 62, 67, 71] },
    { root: 40, picks: [56, 59, 64, 68] },
  ] as const;
  const order = [0, 2, 1, 3, 2, 1];

  for (let bar = 0; bar < 16; bar++) {
    const at = bar * 4;
    const { root, picks } = harmony[Math.floor(bar / 2) % 4]!;
    const heavy = bar >= 6 && bar < 14;

    // El arpegio deja un hueco al final de cada compás para respirar.
    order.forEach((pick, i) => {
      play('guitar', picks[pick]!, at + i * 0.5, 2, i === 0 ? 0.42 : 0.32, i % 2 ? -0.3 : -0.45);
    });
    if (bar % 2 === 0) {
      play('bass', root, at, 5.5, 0.44);
      if (!heavy) chord('strings', picks.slice(1, 3), at, 8.2, 0.14);
    } else play('bass', root, at + 2, 1.5, 0.34);

    if (heavy) {
      // Quintas graves: una larga y dos golpes apagados que empujan al siguiente compás.
      chord('crunch', [root, root + 7], at, bar % 2 ? 1.4 : 3, 0.34, { pan: 0.3 });
      if (bar % 2) {
        chord('crunch', [root, root + 7], at + 2.5, 0.3, 0.26, { pan: 0.3 });
        chord('crunch', [root, root + 7], at + 3, 0.3, 0.28, { pan: 0.3 });
      }
    }
    if (bar >= 4 && bar < 15) {
      play('kick', 0, at, 0.3, 0.5);
      if (bar % 2) play('kick', 0, at + 2.5, 0.3, 0.36);
      play('snare', 0, at + 2, 0.4, heavy ? 0.34 : 0.22);
      for (const beat of [1, 3]) play('hat', 0, at + beat, 0.1, 0.07, 0.35);
    }
  }
  // Melodía escasa, en el registro medio.
  line(
    'guitar',
    25,
    [
      [73, 0, 1.5],
      [71, 1.5, 1],
      [69, 2.5, 3.5],
    ],
    0.4,
    0.3,
  );
  line(
    'guitar',
    41,
    [
      [74, 0, 1.5],
      [73, 1.5, 1.5],
      [67, 3, 3],
    ],
    0.4,
    0.3,
  );
  line(
    'guitar',
    53,
    [
      [71, 0, 1],
      [68, 1, 1.5],
      [64, 2.5, 4],
    ],
    0.36,
    0.3,
  );
  return { bpm: 74, beats: 64, space: 0.42, brightness: 4800, notes };
}
