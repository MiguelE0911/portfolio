import { createSheet } from '../compose';
import type { Score } from '../types';

/** Post-punk. El bajo lleva la melodía; una nota aguda contesta, como un equipo lejano. */
export function coresync(): Score {
  const { notes, chord, line, play } = createSheet('coresync');
  const roots = [49, 45, 52, 54];
  const pads = [
    [56, 61, 64],
    [57, 61, 64],
    [56, 59, 64],
    [57, 61, 66],
  ];
  const steps = [
    [0, 0, 1.4],
    [12, 1.5, 0.5],
    [7, 2, 1],
    [10, 3, 0.5],
    [7, 3.5, 0.5],
  ] as const;
  for (let bar = 0; bar < 16; bar++) {
    const at = bar * 4;
    const step = Math.floor(bar / 2) % 4;
    const root = roots[step]!;
    // La segunda mitad de cada acorde respira.
    const phrase = bar % 2 ? [steps[0], steps[2]] : steps;
    const third = root === 45 || root === 52 ? 11 : 10;
    line(
      'bass',
      at,
      phrase.map(([interval, beat, length]) => [
        root + (interval === 10 ? third : interval),
        beat,
        length,
      ]),
      0.6,
    );
    if (bar % 2 === 0) chord('strings', pads[step]!, at, 8.4, 0.24);
    if (bar >= 4) {
      play('snare', 0, at + 2, 0.3, 0.2, 0.15);
      play('kick', 0, at, 0.3, 0.26);
      if (bar % 2) play('hat', 0, at + 3.5, 0.1, 0.1, -0.3);
    }
  }
  for (const [bar, pitch] of [
    [3, 76],
    [7, 73],
    [11, 80],
    [14, 76],
  ] as const) {
    line(
      'guitar',
      bar * 4 + 1,
      [
        [pitch, 0, 2],
        [pitch - 3, 1.5, 2.5],
      ],
      0.42,
      0.5,
    );
  }
  return { bpm: 84, beats: 64, space: 0.5, brightness: 4800, notes };
}
