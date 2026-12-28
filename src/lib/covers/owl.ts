import { INK, polar, range, round, SLEEVE } from './shared';

const EYES = [80, 160] as const;
const EYE_Y = 118;

/** Gema de talla brillante, vista desde arriba. */
function gem(cx: number): string {
  const outer = range(8).map((i) => polar(cx, EYE_Y, 25, i * 45 + 22.5));
  const table = range(8).map((i) => polar(cx, EYE_Y, 12.5, i * 45));
  const facets = range(8)
    .map((i) => {
      const [a, b] = [table[i]!, table[(i + 1) % 8]!];
      return `M${outer[i]!.join(' ')}L${a.join(' ')}M${outer[i]!.join(' ')}L${b.join(' ')}`;
    })
    .join('');
  return `<path d="M${outer.map((p) => p.join(' ')).join('L')}Z" fill="${SLEEVE}"/>
    <path d="${facets}" stroke-width="1.8"/><path d="M${table.map((p) => p.join(' ')).join('L')}Z" fill="${INK}"/>`;
}

/**
 * Forty Five Jewelry, a partir de "Diamond Eyes": los discos faciales de un búho, trazados
 * con rayos como el destello de una joya. En lugar de ojos, dos diamantes.
 */
export function owl(): string {
  const rays = EYES.map((cx, side) =>
    range(48)
      .map((i) => {
        const angle = i * 7.5 + 3.75;
        const radians = (angle * Math.PI) / 180;
        // Hacia el centro, los rayos de ambos ojos se detienen en el eje del rostro.
        const inward = Math.cos(radians) * (side === 0 ? 1 : -1);
        const brow = Math.max(0, -Math.sin(radians)) * Math.max(0, -inward) * 26;
        const limit = inward > 0.02 ? 37 / inward : Infinity;
        const length = Math.min(62 + brow + (i % 2 ? 0 : -9), limit);
        if (length < 34) return '';
        return `M${polar(cx, EYE_Y, 32, angle).join(' ')}L${polar(cx, EYE_Y, round(length), angle).join(' ')}`;
      })
      .join(''),
  ).join('');
  return `<g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="${rays}"/>${EYES.map(gem).join('')}
    <path d="M120 130L129 146L120 170L111 146Z" fill="${INK}" stroke="${SLEEVE}" stroke-width="5"/></g>`;
}
