import { atom, computed } from 'nanostores';
import { STORAGE_PREFIX } from '@/lib/preferences';
import { setSound, setVolume } from '@/lib/sound';

export interface Disc {
  slug: string;
  title: string;
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(STORAGE_PREFIX + key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, value);
  } catch {
    // Almacenamiento bloqueado: la preferencia dura lo que dure la visita.
  }
}

const browser = typeof window !== 'undefined';
const DEFAULT_VOLUME = 0.6;

function readVolume(): number {
  const stored = browser ? read('volume') : null;
  const value = Number(stored);
  return stored !== null && value >= 0 && value <= 1 ? value : DEFAULT_VOLUME;
}

/** Slug del disco puesto en el plato, o `null` si está vacío. */
export const activeDisc = atom<string | null>(null);
export const playing = atom(false);
/** Siempre empieza apagado: solo un gesto del visitante enciende el sonido. */
export const sound = atom(false);
export const volume = atom(readVolume());

export function putDisc(slug: string) {
  activeDisc.set(slug);
  playing.set(true);
}

/** Pone el disco y lo hace sonar, salvo que el visitante haya silenciado antes. */
export function playDisc(slug: string) {
  putDisc(slug);
  if (!browser || read('muted') !== '1') sound.set(true);
}

export function removeDisc() {
  activeDisc.set(null);
  playing.set(false);
}

/** Botón de sonido: la elección se recuerda en próximas visitas. */
export function toggleSound() {
  const on = !sound.get();
  save('muted', on ? '0' : '1');
  sound.set(on);
}

export function changeVolume(value: number) {
  save('volume', String(value));
  volume.set(value);
}

/** Disco vecino, dando la vuelta al llegar a los extremos. */
export function neighbour(discs: readonly Disc[], slug: string | null, step: 1 | -1) {
  const index = discs.findIndex((d) => d.slug === slug);
  if (index === -1) return discs[0];
  return discs[(index + step + discs.length) % discs.length];
}

if (browser) {
  setVolume(volume.get());
  volume.listen(setVolume);
  computed([playing, sound, activeDisc], (isPlaying, hasSound, slug) => ({
    on: isPlaying && hasSound,
    slug,
  })).listen(({ on, slug }) => setSound(on, slug));
}
