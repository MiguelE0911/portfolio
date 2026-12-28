import { INK, polar, range, round, SLEEVE } from './shared';

/** SIGBC, a partir de "The College Dropout": una sala entera para un solo espectador. */
export function stands(): string {
  const [columns, rows, pitchX, pitchY] = [7, 6, 24, 25];
  const seats = range(rows)
    .flatMap((row) =>
      range(columns).map((column) => {
        // Filas alternas desfasadas, como en un cine.
        const x = 120 + (column - (columns - 1) / 2 + (row % 2 ? 0.5 : 0)) * pitchX;
        const y = 120 + (row - (rows - 1) / 2) * pitchY;
        const reach = Math.max(
          ...[-10, 10].map((dx) => Math.hypot(x + dx - 120, Math.abs(y - 120) + 9)),
        );
        if (reach > 82) return '';
        const taken = row === 3 && column === 3;
        return taken
          ? viewer(round(x), round(y))
          : `<path d="M${round(x - 8.5)} ${round(y + 8)}V${round(y - 3)}Q${round(x - 8.5)} ${round(y - 9)} ${round(x - 2.5)} ${round(y - 9)}H${round(x + 2.5)}Q${round(x + 8.5)} ${round(y - 9)} ${round(x + 8.5)} ${round(y - 3)}V${round(y + 8)}Z"/>`;
      }),
    )
    .join('');
  // Marco ovalado de la portada, convertido en perforaciones de película.
  const frame = range(40)
    .map((i) => {
      const [x, y] = polar(120, 120, 99, i * 9);
      return `<rect x="${x - 3.5}" y="${y - 5}" width="7" height="10" rx="2" transform="rotate(${i * 9} ${x} ${y})"/>`;
    })
    .join('');
  return `<g fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round">${seats}
    <circle cx="120" cy="120" r="88.500"/><circle cx="120" cy="120" r="109.500"/></g><g fill="${INK}">${frame}</g>`;
}

/** El único asiento ocupado: un carrete de película por cabeza. */
function viewer(x: number, y: number): string {
  const holes = range(5)
    .map((i) => {
      const [hx, hy] = polar(x, y - 8, 7.2, i * 72 - 90);
      return `<circle cx="${hx}" cy="${hy}" r="2.8" fill="${SLEEVE}" stroke="none"/>`;
    })
    .join('');
  return `<path d="M${x - 11} ${y + 9}V${y + 2}Q${x} ${y - 6} ${x + 11} ${y + 2}V${y + 9}Z" fill="${INK}"/>
    <circle cx="${x}" cy="${y - 8}" r="13" fill="${INK}" stroke="${SLEEVE}" stroke-width="3"/>${holes}`;
}
