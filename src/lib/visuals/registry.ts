import type { VisualModule } from './types';

interface VisualDefinition {
  load: () => Promise<VisualModule>;
  /** Las piezas WebGL comparten un cupo limitado de contextos. */
  webgl?: boolean;
}

/** Para añadir una pieza: crea `src/visuals/<nombre>/` y regístrala aquí. */
export const visuals = {
  'ascii-record': { load: () => import('@/visuals/ascii-record') },
  'ascii-cover': { load: () => import('@/visuals/ascii-cover') },
  'ascii-develop': { load: () => import('@/visuals/ascii-develop') },
  'ascii-equalizer': { load: () => import('@/visuals/ascii-equalizer') },
  'ascii-cassette': { load: () => import('@/visuals/ascii-cassette') },
  'ascii-tape': { load: () => import('@/visuals/ascii-tape') },
  'ascii-star': { load: () => import('@/visuals/ascii-star') },
  'ascii-dust': { load: () => import('@/visuals/ascii-dust') },
  'half-record': { load: () => import('@/visuals/half-record') },
  'vinyl-3d': { load: () => import('@/visuals/vinyl-3d/index.svelte'), webgl: true },
} satisfies Record<string, VisualDefinition>;

export type VisualName = keyof typeof visuals;

export const getVisual = (name: string): VisualDefinition | undefined =>
  (visuals as Record<string, VisualDefinition>)[name];
