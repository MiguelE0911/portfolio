/** Portadas generativas: cada motivo alude a lo que hace el proyecto. */
export const COVER_MOTIFS = ['network', 'signal', 'matrix', 'aging', 'gem', 'seats'] as const;
export type CoverMotif = (typeof COVER_MOTIFS)[number];

export const COVER_SIZE = 240;

/** Generador pseudoaleatorio con semilla (mulberry32): misma semilla, misma portada. */
export function createRandom(seed: string): () => number {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.codePointAt(0)!, 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (value: number) => Number(value.toFixed(1));
const range = (count: number) => Array.from({ length: count }, (_, i) => i);

const motifs: Record<CoverMotif, (random: () => number) => string> = {
  // Personas conectadas en equipos.
  network(random) {
    const nodes = range(9).map((i) => {
      const angle = i * 2.4 + random() * 0.6;
      const distance = 18 + Math.sqrt(i) * 30;
      return {
        x: n(120 + Math.cos(angle) * distance),
        y: n(120 + Math.sin(angle) * distance),
        r: n(7 + random() * 13),
      };
    });
    const links = nodes
      .flatMap((a, i) =>
        nodes
          .slice(i + 1)
          .filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < 82)
          .map((b) => `<path d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`),
      )
      .join('');
    const dots = nodes.map((d) => `<circle cx="${d.x}" cy="${d.y}" r="${d.r}"/>`).join('');
    return `<g stroke="currentColor" stroke-width="3">${links}</g>${dots}`;
  },
  // Señal que va y vuelve de un equipo remoto.
  signal(random) {
    const lines = range(13).map((row) => {
      const y = 36 + row * 14;
      const height = 8 + random() * 34;
      const center = 90 + random() * 60;
      const points = range(33).map((i) => {
        const x = 24 + i * 6;
        const peak = Math.exp(-(((x - center) / 26) ** 2)) * height;
        return `${x} ${n(y - peak * (0.75 + random() * 0.5))}`;
      });
      return `<path d="M${points.join('L')}"/>`;
    });
    return `<g fill="var(--sleeve)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round">${lines.join('')}</g>`;
  },
  // Matriz de LEDs 8×8.
  matrix(random) {
    return range(64)
      .map((i) => {
        const on = random() > 0.45;
        const [x, y] = [43 + (i % 8) * 22, 43 + Math.floor(i / 8) * 22];
        return `<circle cx="${x}" cy="${y}" r="${on ? 8.5 : 3}"/>`;
      })
      .join('');
  },
  // Antigüedad de saldos: cinco tramos que se reducen.
  aging(random) {
    return range(5)
      .map((i) => {
        const height = 168 * 0.68 ** i + random() * 14;
        return `<rect x="${34 + i * 36}" y="${n(206 - height)}" width="28" height="${n(height)}"/>`;
      })
      .join('');
  },
  // Facetas de una gema vista desde arriba.
  gem(random) {
    const turn = random();
    const point = (radius: number, i: number) => {
      const angle = ((i + turn) / 8) * Math.PI * 2;
      return `${n(120 + Math.cos(angle) * radius)} ${n(120 + Math.sin(angle) * radius)}`;
    };
    const facets = range(8)
      .map(
        (i) =>
          `<path opacity="${n(0.3 + random() * 0.7)}" d="M${point(46, i)}L${point(88, i + 0.5)}L${point(46, i + 1)}Z"/>` +
          `<path d="M${point(88, i + 0.5)}L${point(88, i + 1.5)}L${point(46, i + 1)}Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`,
      )
      .join('');
    return `${facets}<path d="M${range(8)
      .map((i) => point(38, i))
      .join('L')}Z"/>`;
  },
  // Sala de cine: butacas libres y ocupadas frente a la pantalla.
  seats(random) {
    const seats = range(6).flatMap((row) =>
      range(8).map((col) => {
        const y = 82 + row * 22 + Math.abs(col - 3.5) * -2.2;
        const taken = random() > 0.6;
        return `<rect x="${35 + col * 22}" y="${n(y)}" width="15" height="13" rx="4"${taken ? ' fill="none" stroke="currentColor" stroke-width="2"' : ''}/>`;
      }),
    );
    return `<path d="M40 46Q120 26 200 46" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>${seats.join('')}`;
  },
};

/** Contenido interno del SVG; `Cover.astro` pone el marco y los colores. */
export const coverMarkup = (motif: CoverMotif, seed: string) => motifs[motif](createRandom(seed));
