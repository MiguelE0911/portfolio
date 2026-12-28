import { createRandom, INK, range, round, SLEEVE } from './shared';

const ROWS = 17;
/** Línea del equipo monitoreado: responde con un pulso propio. */
const LIVE = 10;

/** CoreSync, a partir de "Unknown Pleasures": señales lejanas y una que contesta. */
export function pulse(): string {
  const random = createRandom('coresync');
  const lines = range(ROWS).map((row) => {
    const y = 52 + row * 9.6;
    const [center, height] = [108 + random() * 26, 16 + random() * 20];
    const second = center + (random() - 0.5) * 50;
    const points = range(61).map((i) => {
      const x = 42 + i * 2.6;
      const envelope =
        Math.exp(-(((x - center) / 17) ** 2)) + 0.6 * Math.exp(-(((x - second) / 11) ** 2));
      const jitter = random() * 1.4 + envelope * height * (0.55 + random() * 0.6);
      return `${round(x)} ${round(y - jitter)}`;
    });
    if (row === LIVE) return '';
    return `<path d="M${points.join('L')}"/>`;
  });
  // Al final, para que ninguna otra línea la tape.
  const beat = 'H92L98 -5L103 0H110L115 7L124 -40L133 16L138 0H146L152 -7L158 0H198';
  const live = `<path transform="translate(0 ${round(52 + LIVE * 9.6)})" d="M42 0${beat}" fill="none" stroke="${INK}" stroke-width="5"/>`;
  return `<g fill="${SLEEVE}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${lines.join('')}${live}</g>`;
}
