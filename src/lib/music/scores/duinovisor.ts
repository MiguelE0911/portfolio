import { createSheet } from '../compose';
import type { Score } from '../types';

/** Electrónica analógica. Un arpegio lento que se enciende y se apaga, como una fila de LEDs. */
export function duinovisor(): Score {
  const { notes, chord, play } = createSheet('duinovisor');
  const chords = [
    [42, 54, 57, 61, 64],
    [38, 54, 57, 61, 66],
    [45, 52, 57, 61, 64],
    [40, 52, 56, 59, 66],
  ];
  const order = [1, 3, 2, 4, 3, 2];
  for (let bar = 0; bar < 16; bar++) {
    const at = bar * 4;
    const pitches = chords[Math.floor(bar / 2) % 4]!;
    if (bar % 2 === 0) {
      play('bass', pitches[0]!, at, 6.5, 0.42);
      chord('organ', pitches.slice(1, 4), at, 8.4, 0.18);
    }
    // La fuerza sube y baja a lo largo del bucle; la voz `arp` abre el filtro con ella.
    const swell = 0.22 + 0.3 * Math.sin(((bar + 0.5) / 16) * Math.PI) ** 2;
    const count = bar % 4 === 3 ? 3 : 6;
    for (let i = 0; i < count; i++) {
      const pitch = pitches[order[i]!]! + 12;
      play('arp', pitch, at + i * 0.6667, 0.6, swell, i % 2 ? 0.45 : -0.45);
    }
  }
  for (const [beat, pitch] of [
    [14, 81],
    [30, 78],
    [46, 85],
    [61, 80],
  ] as const) {
    play('bell', pitch, beat, 3, 0.16, 0.2);
  }
  return { bpm: 72, beats: 64, space: 0.6, brightness: 5200, notes };
}
