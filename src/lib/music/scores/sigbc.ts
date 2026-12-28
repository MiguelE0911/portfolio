import { createSheet } from '../compose';
import type { Score } from '../types';

/** Soul de sampler: piano eléctrico, cuerdas y una batería que llega siempre un poco tarde. */
export function sigbc(): Score {
  const { notes, chord, line, play } = createSheet('sigbc');
  const chords = [
    [41, 57, 60, 64, 67],
    [40, 56, 59, 62, 67],
    [45, 55, 60, 64, 71],
    [38, 57, 60, 65, 64],
  ];
  for (let bar = 0; bar < 16; bar++) {
    const at = bar * 4;
    const [root, ...upper] = chords[bar % 4]! as [number, ...number[]];
    chord('keys', upper, at, 2.2, 0.38, { strum: 0.02, pan: -0.15 });
    chord('keys', upper.slice(1), at + 2.6, 1, 0.24, { strum: 0.02, pan: -0.15 });
    play('bass', root, at, 1.6, 0.52);
    play('bass', bar % 2 ? root + 7 : root + 12, at + 2.6, 0.8, 0.34);
    if (bar % 8 >= 4)
      chord('strings', [upper[1]! + 12, upper[2]! + 12], at, 4.2, 0.24, { pan: 0.35 });
    if (bar >= 2 && bar !== 15) {
      play('kick', 0, at, 0.3, 0.4);
      play('kick', 0, at + 2.6, 0.3, 0.26);
      play('snare', 0, at + 1.05, 0.3, 0.17, 0.1);
      play('snare', 0, at + 3.05, 0.3, 0.19, 0.1);
      for (const beat of [0.6, 1.6, 2.1, 3.6]) play('hat', 0, at + beat, 0.1, 0.07, -0.35);
    }
  }
  line(
    'keys',
    13,
    [
      [76, 0, 0.6],
      [74, 0.6, 0.6],
      [72, 1.2, 2],
    ],
    0.3,
    0.3,
  );
  line(
    'keys',
    29,
    [
      [69, 0, 0.6],
      [72, 0.6, 1],
      [74, 1.6, 1.6],
    ],
    0.3,
    0.3,
  );
  line(
    'keys',
    45,
    [
      [79, 0, 0.6],
      [76, 0.6, 0.6],
      [74, 1.2, 0.6],
      [72, 1.8, 2],
    ],
    0.28,
    0.3,
  );
  return { bpm: 78, beats: 64, space: 0.35, brightness: 5200, notes };
}
