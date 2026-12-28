import { INK, range, round, SLEEVE } from './shared';

const [CENTER_X, CENTER_Y] = [170, 174];
const TURNS = 4.68;
const STEPS = 40;

/**
 * Kobra, a partir del álbum negro de Metallica: una cobra enroscada en la esquina, casi
 * perdida en el vacío. Vista desde arriba, su cuerpo son los surcos de un disco.
 */
export function coil(): string {
  const at = (turn: number) => {
    const angle = turn * Math.PI * 2;
    const radius = 9 + turn * 8.4;
    return [CENTER_X + Math.cos(angle) * radius, CENTER_Y + Math.sin(angle) * radius] as const;
  };
  const body = range(Math.floor(TURNS * STEPS) + 1).map((i) => at(i / STEPS));
  const [x, y] = body.at(-1)!;
  const [fromX, fromY] = body.at(-3)!;
  const heading = (Math.atan2(y - fromY, x - fromX) * 180) / Math.PI;
  const path = body.map((point) => point.map(round).join(' ')).join('L');
  // La cabeza sale por la tangente, con ojos y lengua.
  return `<g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${path}" stroke-width="4.6"/>
    <g transform="translate(${round(x)} ${round(y)}) rotate(${round(heading)})">
      <path d="M-3 -3C5 -11 15 -10 23 -3Q25 0 23 3C15 10 5 11 -3 3Z" fill="${INK}" stroke-width="2"/>
      <path d="M25 0H32M32 0L37 -4M32 0L37 4" stroke-width="2"/>
      <circle cx="13" cy="-4.500" r="1.9" fill="${SLEEVE}" stroke="none"/><circle cx="13" cy="4.500" r="1.9" fill="${SLEEVE}" stroke="none"/>
    </g></g><circle cx="${CENTER_X}" cy="${CENTER_Y}" r="3.2" fill="${INK}"/>`;
}
