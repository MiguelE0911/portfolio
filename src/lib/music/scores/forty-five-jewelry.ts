import { createSheet } from '../compose';
import type { Score } from '../types';

/** Shoegaze. Una pared de guitarra suave y grave, con destellos agudos como facetas. */
export function fortyFiveJewelry(): Score {
  const { notes, chord, play } = createSheet('forty-five-jewelry');
  const chords = [
    [36, 48, 55, 62, 63],
    [44, 51, 56, 60, 67],
    [39, 51, 58, 62, 65],
    [46, 53, 58, 60, 65],
    [44, 51, 56, 63, 67],
    [43, 50, 58, 62, 65],
  ];
  chords.forEach((pitches, i) => {
    const at = i * 8;
    play('bass', pitches[0]! < 40 ? pitches[0]! + 0 : pitches[0]! - 0, at, 7.6, 0.42);
    chord('fuzz', pitches.slice(1, 3), at, 8.2, 0.3, { pan: i % 2 ? 0.2 : -0.2 });
    chord('strings', pitches.slice(2), at, 8.8, 0.26);
    chord('guitar', pitches.slice(2), at + 2, 4, 0.26, { strum: 0.5, pan: 0.4 });
  });
  for (const [beat, pitch] of [
    [6, 79],
    [13, 82],
    [22, 77],
    [30, 84],
    [37, 79],
    [45, 74],
  ] as const) {
    play('bell', pitch, beat, 4, 0.2, beat % 2 ? -0.5 : 0.5);
    play('bell', pitch + 7, beat + 0.5, 3, 0.09, beat % 2 ? 0.5 : -0.5);
  }
  return { bpm: 66, beats: 48, space: 0.7, brightness: 4600, notes };
}
