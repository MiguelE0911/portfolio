import type { ResolvedQuality } from '@/lib/preferences';

export interface VisualContext {
  /** Contenedor ya dimensionado. La pieza dibuja dentro y no cambia su tamaño. */
  host: HTMLElement;
  quality: Exclude<ResolvedQuality, 'static'>;
}

/** Contrato que cumple toda pieza visual, sea ASCII, 3D o lo que venga después. */
export interface VisualInstance {
  pause(): void;
  resume(): void;
  /** Debe liberar todo: listeners, observers, relojes y contextos WebGL. */
  destroy(): void;
  /** Se llama al cambiar el color del vinilo o el tema. */
  refreshTheme?(): void;
}

export interface VisualModule {
  /** La pieza se monta en pausa; `Stage` llama a `resume` si está a la vista. */
  mount(context: VisualContext): VisualInstance | Promise<VisualInstance>;
}
