import { createSheet } from '../compose';
import type { Score } from '../types';

/** Rock espacial. Dos guitarras se responden desde lados opuestos y acaban tocando juntas. */
export function devmatch(): Score {
  const { notes, chord, line, play } = createSheet('devmatch');
  const chords = [
    [50, 57, 61, 64, 66],
    [47, 54, 57, 62, 66],
    [43, 55, 59, 62, 66],
    [40, 55, 59, 62, 66],
    [43, 54, 59, 62, 69],
    [45, 55, 59, 62, 64],
  ];
  chords.forEach((pitches, i) => {
    chord('organ', pitches.slice(1), i * 8, 8.6, 0.34);
    play('bass', pitches[0]!, i * 8, 5, 0.5);
    play('bass', pitches[0]!, i * 8 + 5.5, 2, 0.3);
  });
  const [left, right] = [-0.55, 0.55];
  line(
    'guitar',
    2,
    [
      [69, 0, 2],
      [66, 1, 2],
      [64, 2.5, 3],
    ],
    0.55,
    left,
  );
  line(
    'guitar',
    10,
    [
      [62, 0, 2],
      [66, 1, 2],
      [71, 2, 3.5],
    ],
    0.5,
    right,
  );
  line(
    'guitar',
    18,
    [
      [74, 0, 1.5],
      [73, 1.5, 1],
      [69, 2.5, 3],
    ],
    0.5,
    left,
  );
  line(
    'guitar',
    26,
    [
      [67, 0, 2],
      [71, 1.5, 1.5],
      [66, 3, 3],
    ],
    0.5,
    right,
  );
  // Se encuentran: misma frase, en terceras.
  line(
    'guitar',
    34,
    [
      [71, 0, 1.5],
      [69, 1.5, 1.5],
      [66, 3, 3],
    ],
    0.45,
    left,
  );
  line(
    'guitar',
    34,
    [
      [74, 0, 1.5],
      [73, 1.5, 1.5],
      [69, 3, 3],
    ],
    0.45,
    right,
  );
  line(
    'guitar',
    42,
    [
      [64, 0, 3],
      [69, 1, 4],
    ],
    0.4,
    0,
  );
  return { bpm: 60, beats: 48, space: 0.55, brightness: 5200, notes };
}
