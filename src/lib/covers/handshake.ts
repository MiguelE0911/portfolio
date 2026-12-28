import { INK, range, round } from './shared';

type Capsule = readonly [x1: number, y1: number, x2: number, y2: number, radius: number];

/** Figura de pie con el brazo extendido, hecha de cápsulas. Mira hacia la derecha. */
const FIGURE: readonly Capsule[] = [
  [82, 70, 82, 72, 14], // cabeza
  [79, 106, 78, 134, 17], // torso
  [73, 140, 67, 194, 7.5], // piernas
  [84, 140, 91, 194, 7.5],
  [88, 106, 104, 124, 6.5], // brazo
  [104, 124, 121, 124, 5.5],
];
const STEP = 5.6;

/** Tramo horizontal de una cápsula a la altura `y`, o nada si no la cruza. */
function slice([x1, y1, x2, y2, radius]: Capsule, y: number): [number, number] | undefined {
  let [from, to] = [Infinity, -Infinity];
  for (const i of range(41)) {
    const t = i / 40;
    const reach = radius ** 2 - (y - (y1 + (y2 - y1) * t)) ** 2;
    if (reach <= 0) continue;
    const x = x1 + (x2 - x1) * t;
    from = Math.min(from, x - Math.sqrt(reach));
    to = Math.max(to, x + Math.sqrt(reach));
  }
  return from < to ? [from, to] : undefined;
}

/** DevMatch, a partir de "Wish You Were Here": dos desconocidos se dan la mano y uno arde. */
export function handshake(): string {
  const calm: string[] = [];
  const burning: string[] = [];
  for (let y = 55; y < 204; y += STEP) {
    // Une los tramos que se tocan para que cada fila sea un solo trazo.
    const spans = FIGURE.map((part) => slice(part, y))
      .filter((span) => span !== undefined)
      .sort((a, b) => a[0] - b[0])
      .reduce<[number, number][]>((merged, [from, to]) => {
        const last = merged.at(-1);
        if (last && from <= last[1] + 1.5) last[1] = Math.max(last[1], to);
        else merged.push([from, to]);
        return merged;
      }, []);
    for (const [from, to] of spans) {
      calm.push(`M${round(from + 1.5)} ${round(y)}H${round(to - 1.5)}`);
      // La otra figura es su espejo; hacia la espalda, las líneas se levantan como llamas.
      const points = range(13).map((i) => {
        const x = to - ((to - from + 16) * i) / 12;
        const heat = Math.max(0, (92 - x) / 34) ** 1.5;
        const lift = heat * (13 + 7 * Math.sin(y * 0.55)) + heat * 3 * Math.sin(x * 0.45 + y * 0.3);
        return `${round(240 - x)} ${round(y - lift)}`;
      });
      burning.push(`M${points.join('L')}`);
    }
  }
  return `<g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${calm.join('')}"/><path d="${burning.join('')}"/><path d="M28 210H212"/></g>`;
}
