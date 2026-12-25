import { atom } from 'nanostores';
import { DEFAULT_VINYL, VINYLS, type VinylId } from '@/config/themes';
import { MODES, QUALITIES, STORAGE_PREFIX, type Mode, type Quality } from '@/lib/preferences';

function read<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = localStorage.getItem(STORAGE_PREFIX + key) as T | null;
    return value && allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, value);
  } catch {
    // Almacenamiento bloqueado: la preferencia dura lo que dure la visita.
  }
}

const vinylIds = VINYLS.map((v) => v.id);

export const vinyl = atom<VinylId>(read('vinyl', vinylIds, DEFAULT_VINYL));
export const mode = atom<Mode>(read('mode', MODES, 'system'));
export const quality = atom<Quality>(read('quality', QUALITIES, 'auto'));

function applyToDocument() {
  const { dataset } = document.documentElement;
  dataset['vinyl'] = vinyl.get();
  if (mode.get() === 'system') delete dataset['mode'];
  else dataset['mode'] = mode.get();
}

export function setVinyl(value: VinylId) {
  save('vinyl', value);
  document.documentElement.dataset['vinyl'] = value;
  vinyl.set(value);
}

export function setMode(value: Mode) {
  save('mode', value);
  if (value === 'system') delete document.documentElement.dataset['mode'];
  else document.documentElement.dataset['mode'] = value;
  mode.set(value);
}

export function setQuality(value: Quality) {
  save('quality', value);
  quality.set(value);
}

// Al navegar, el router reemplaza los atributos de <html>. El script de arranque los
// restaura desde localStorage; esto cubre el caso de almacenamiento bloqueado.
if (typeof document !== 'undefined') {
  document.addEventListener('astro:after-swap', applyToDocument);
}
