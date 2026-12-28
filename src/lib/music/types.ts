export const VOICES = [
  'organ',
  'strings',
  'guitar',
  'fuzz',
  'crunch',
  'bass',
  'arp',
  'keys',
  'bell',
  'kick',
  'snare',
  'hat',
] as const;
export type VoiceName = (typeof VOICES)[number];

/** Voces sin afinación: ignoran `pitch`. */
export const PERCUSSION: readonly VoiceName[] = ['kick', 'snare', 'hat'];

export interface Note {
  voice: VoiceName;
  /** Nota MIDI: 60 es el do central. */
  pitch: number;
  /** Inicio y duración, en tiempos. */
  beat: number;
  length: number;
  /** Fuerza, de 0 a 1. */
  velocity: number;
  /** De -1 (izquierda) a 1 (derecha). */
  pan?: number;
}

export interface Score {
  bpm: number;
  beats: number;
  /** Cantidad de sala, de 0 a 1. */
  space: number;
  /** Frecuencia por encima de la cual se atenúa, en Hz. */
  brightness: number;
  notes: Note[];
}

export const durationOf = (score: Score) => (score.beats * 60) / score.bpm;
