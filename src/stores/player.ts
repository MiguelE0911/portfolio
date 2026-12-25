import { atom, computed } from 'nanostores';
import { setCrackle } from '@/lib/crackle';

export interface Disc {
  slug: string;
  title: string;
}

/** Slug del disco puesto en el plato, o `null` si está vacío. */
export const activeDisc = atom<string | null>(null);
export const playing = atom(false);
export const sound = atom(false);

export function putDisc(slug: string) {
  activeDisc.set(slug);
  playing.set(true);
}

export function removeDisc() {
  activeDisc.set(null);
  playing.set(false);
}

/** Disco vecino, dando la vuelta al llegar a los extremos. */
export function neighbour(discs: readonly Disc[], slug: string | null, step: 1 | -1) {
  const index = discs.findIndex((d) => d.slug === slug);
  if (index === -1) return discs[0];
  return discs[(index + step + discs.length) % discs.length];
}

if (typeof window !== 'undefined') {
  computed([playing, sound], (isPlaying, hasSound) => isPlaying && hasSound).listen(setCrackle);
}
