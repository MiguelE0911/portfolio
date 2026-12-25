import { quality } from '@/stores/preferences';
import { resolveQuality, type ResolvedQuality } from './preferences';

interface NavigatorHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)');

export function currentQuality(): ResolvedQuality {
  const nav = navigator as NavigatorHints;
  return resolveQuality(quality.get(), {
    reducedMotion: reducedMotion().matches,
    saveData: nav.connection?.saveData ?? false,
    memory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
  });
}

/** Avisa cuando cambia la preferencia del visitante o la del sistema. */
export function onQualityChange(callback: () => void): () => void {
  const media = reducedMotion();
  const stop = quality.listen(callback);
  media.addEventListener('change', callback);
  return () => {
    stop();
    media.removeEventListener('change', callback);
  };
}
