import { INK, range, round, SLEEVE } from './shared';

/** Par, para que la corriente se reparta igual a ambos lados de la moneda. */
const LINES = 12;
const SPACING = 11;
/** Radio de la moneda. */
const COIN = 25;

/** Remolinos de la estela: posición tras la moneda, alcance y giro en radianes. */
const EDDIES = [
  { x: 74, y: 0, reach: 24, turn: 3.6 },
  { x: 128, y: 0, reach: 24, turn: -2.6 },
  { x: 176, y: 0, reach: 22, turn: 1.4 },
] as const;

/** Lleva un punto de la corriente a donde lo deja el paso de la moneda. */
function drift(x: number, y: number): readonly [number, number] {
  // La corriente se abre para rodear la moneda, con un margen vacío.
  const opening = (COIN + 5) ** 2 * Math.exp(-((x / 34) ** 2));
  let [px, py] = [x, Math.sign(y) * Math.sqrt(y * y + opening)];
  for (const eddy of EDDIES) {
    const [dx, dy] = [px - eddy.x, py - eddy.y];
    const angle = eddy.turn * Math.exp(-(dx * dx + dy * dy) / eddy.reach ** 2);
    px = eddy.x + dx * Math.cos(angle) - dy * Math.sin(angle);
    py = eddy.y + dx * Math.sin(angle) + dy * Math.cos(angle);
  }
  return [px, py];
}

/** Vuelto, a partir de "Currents": una moneda cruza la corriente y deja remolinos a su paso. */
export function currents(): string {
  const lines = range(LINES)
    .map((line) => {
      const y = (line - (LINES - 1) / 2) * SPACING;
      const points = range(181).map((i) =>
        drift(-130 + i * 2, y)
          .map(round)
          .join(' '),
      );
      return `M${points.join('L')}`;
    })
    .join('');
  return `<g transform="translate(76 154) rotate(-32)"><path d="${lines}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></g>
    <circle cx="76" cy="154" r="${COIN}" fill="${INK}"/>
    <path d="M65.5 143L76 166L86.5 143" fill="none" stroke="${SLEEVE}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
}
