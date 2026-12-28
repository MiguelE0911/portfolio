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
  'ascii-equalizer': { load: () => import('@/visuals/ascii-equalizer') },
  'ascii-walkman': { load: () => import('@/visuals/ascii-walkman') },
  'half-record': { load: () => import('@/visuals/half-record') },
  'vinyl-3d': { load: () => import('@/visuals/vinyl-3d/index.svelte'), webgl: true },
} satisfies Record<string, VisualDefinition>;

export type VisualName = keyof typeof visuals;

export const getVisual = (name: string): VisualDefinition | undefined =>
  (visuals as Record<string, VisualDefinition>)[name];
