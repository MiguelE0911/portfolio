import { CELL_ASPECT, renderFrame, rowsFor } from '@/lib/ascii/engine';
import { COLUMNS, starSampler } from './sampler';

/** Un carácter de la estrella. Las posiciones van de 0 a 1 dentro del contenedor. */
export interface Particle {
  char: string;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function createParticles(): Particle[] {
  const rows = rowsFor(COLUMNS);
  return renderFrame(starSampler, COLUMNS, 0).base.flatMap((line, row) =>
    [...line].flatMap((char, column) => {
      if (char === ' ') return [];
      const homeX = (column + 0.5) / COLUMNS;
      const homeY = (row + 0.5) / rows;
      return [{ char, homeX, homeY, x: homeX, y: homeY, vx: 0, vy: 0 }];
    }),
  );
}

const RADIUS = 0.2;

/** Cada carácter huye del puntero y un resorte lo devuelve a su sitio. */
export function stepParticles(
  particles: Particle[],
  delta: number,
  pointer?: { x: number; y: number },
) {
  const steps = Math.max(1, Math.ceil(delta * 60));
  const dt = delta / steps;
  for (let step = 0; step < steps; step++) {
    for (const p of particles) {
      let ax = (p.homeX - p.x) * 60 - p.vx * 9;
      let ay = (p.homeY - p.y) * 60 - p.vy * 9;
      if (pointer) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 0.001;
        if (distance < RADIUS) {
          const force = ((1 - distance / RADIUS) * 26) / distance;
          ax += dx * force;
          ay += dy * force;
        }
      }
      p.vx += ax * dt;
      p.vy += ay * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }
}

/** ゴ dibujado con caracteres, sin depender de que haya una fuente japonesa. */
export const GO = [
  '.......#.#.',
  '........#.#',
  '########...',
  '########...',
  '......##...',
  '......##...',
  '......##...',
  '########...',
  '########...',
];
export const GO_RATIO = CELL_ASPECT;
