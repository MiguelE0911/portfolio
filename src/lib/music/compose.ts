import { createRandom } from '@/lib/covers/shared';
import type { Note, VoiceName } from './types';

/** Ayudas para escribir partituras. Todo se expresa en tiempos, no en segundos. */
export function createSheet(seed: string) {
  const notes: Note[] = [];
  const random = createRandom(seed);

  const play = (
    voice: VoiceName,
    pitch: number,
    beat: number,
    length: number,
    velocity: number,
    pan = 0,
  ) => {
    // Pequeñas diferencias de tiempo y fuerza: evita que suene a máquina.
    const late = random() * 0.025;
    notes.push({
      voice,
      pitch,
      beat: beat + late,
      length,
      velocity: velocity * (0.88 + random() * 0.12),
      pan,
    });
  };

  return {
    notes,
    play,
    /** Varias notas a la vez. `strum` las separa, como al rasguear. */
    chord(
      voice: VoiceName,
      pitches: readonly number[],
      beat: number,
      length: number,
      velocity: number,
      { strum = 0, pan = 0 } = {},
    ) {
      pitches.forEach((pitch, i) => play(voice, pitch, beat + i * strum, length, velocity, pan));
    },
    /** Melodía: tríos de nota, tiempo relativo y duración. */
    line(
      voice: VoiceName,
      start: number,
      phrase: readonly (readonly [pitch: number, beat: number, length: number])[],
      velocity: number,
      pan = 0,
    ) {
      for (const [pitch, beat, length] of phrase) {
        play(voice, pitch, start + beat, length, velocity, pan);
      }
    },
  };
}
