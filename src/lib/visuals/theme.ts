import { mode, vinyl } from '@/stores/preferences';
import type { TokenName } from '@/config/themes';

/** Color ya resuelto de un token, en el formato CSS del navegador. */
export function readToken(name: TokenName): string {
  const probe = document.createElement('span');
  probe.style.cssText = `display:none;color:var(--${name})`;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/** Igual que `readToken`, en `rgb()`: Three.js no interpreta `oklch()`. */
export function readTokenRgb(name: TokenName): string {
  const ctx = document.createElement('canvas').getContext('2d')!;
  ctx.fillStyle = readToken(name);
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

export function onThemeChange(callback: () => void): () => void {
  const media = matchMedia('(prefers-color-scheme: dark)');
  const stops = [vinyl.listen(callback), mode.listen(callback)];
  media.addEventListener('change', callback);
  return () => {
    stops.forEach((stop) => stop());
    media.removeEventListener('change', callback);
  };
}
