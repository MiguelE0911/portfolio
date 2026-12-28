import type { Sampler } from '@/lib/ascii/engine';

export const COLUMNS = 72;

/** Vinilo visto desde arriba: surcos, brillo fijo de la luz y etiqueta girada `turn` radianes. */
export const recordSampler: Sampler = (x, y, turn) => {
  const radius = Math.hypot(x, y) / 0.97;
  if (radius > 1 || radius < 0.05) return { value: 0 };
  const angle = Math.atan2(y, x);
  const spin = angle - turn;

  if (radius < 0.36) {
    // Etiqueta: un sector más claro deja ver el giro.
    if (radius > 0.33) return { value: 0.35, accent: true };
    const printed = Math.cos(spin) > 0.25 || radius < 0.12;
    return { value: printed ? 0.95 : 0.55, accent: true };
  }

  const groove = 0.5 + 0.5 * Math.sin(radius * 58 + Math.sin(spin * 3) * 0.5);
  const shine = Math.abs(Math.cos(angle + 0.7)) ** 10;
  const gap = Math.abs(radius - 0.66) < 0.018 ? 0 : 1;
  return { value: gap * (0.12 + groove * 0.24 + shine * 0.62) };
};
