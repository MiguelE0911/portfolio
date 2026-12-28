import { INK, range, round } from './shared';

/** DuinoVisor, a partir de "The Dark Side of the Moon": entra una señal y salen luces. */
export function prism(): string {
  // Onda digital del sensor, inclinada hacia el prisma.
  const wave = `<path transform="translate(0 150) rotate(-15)" d="M-6 0H10V-13H24V0H36V-13H42V0H58V-13H72V0H97" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
  // Patas de circuito integrado a lo largo de la base.
  const pins = range(7)
    .map((i) => `<path d="M${72 + i * 16} 160V173" stroke="${INK}" stroke-width="5"/>`)
    .join('');
  const beam = `<path d="M91 125L141 100L149 124Z" fill="${INK}" opacity=".35"/>`;
  const leds = range(6)
    .map((row) => {
      const slope = 0.1 + row * 0.062;
      const top = 102 + row * 4.4;
      return range(7)
        .map((i) => {
          const x = 162 + i * 12.6;
          return `<circle cx="${round(x)}" cy="${round(top + (x - 146) * slope)}" r="${round((1.5 + i * 0.52) * (row % 2 ? 0.72 : 1.1))}"/>`;
        })
        .join('');
    })
    .join('');
  return `${wave}${beam}<g fill="${INK}">${leds}</g>${pins}
    <path d="M120 62L177 160H63Z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="120" cy="146" r="4" fill="${INK}"/>`;
}
