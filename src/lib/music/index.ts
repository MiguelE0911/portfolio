import { renderScore } from './render';
import { scores } from './scores';

const MAX_CACHED = 2;
const cache = new Map<string, Promise<AudioBuffer>>();

/** Pista de un proyecto, o `undefined` si no tiene. Solo se guardan las dos últimas. */
export function loadTrack(slug: string): Promise<AudioBuffer> | undefined {
  const score = scores[slug];
  if (!score) return undefined;
  const track = cache.get(slug) ?? renderScore(score());
  // Reinsertarla la marca como la más reciente.
  cache.delete(slug);
  cache.set(slug, track);
  track.catch(() => cache.delete(slug));
  for (const old of cache.keys()) {
    if (cache.size <= MAX_CACHED) break;
    cache.delete(old);
  }
  return track;
}
