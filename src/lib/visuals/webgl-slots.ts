/** Limita cuántos contextos WebGL conviven: los móviles los pierden si hay demasiados. */
export interface SlotOwner {
  isVisible(): boolean;
  /** El cupo pasa a otra pieza: hay que liberar el contexto ya. */
  evict(): void;
}

export function createSlots(limit: () => number) {
  const owners = new Set<SlotOwner>();
  return {
    acquire(owner: SlotOwner): boolean {
      if (owners.has(owner)) return true;
      if (owners.size >= limit()) {
        const idle = [...owners].find((o) => !o.isVisible());
        if (!idle) return false;
        owners.delete(idle);
        idle.evict();
      }
      owners.add(owner);
      return true;
    },
    release: (owner: SlotOwner) => void owners.delete(owner),
  };
}

export const webglSlots = createSlots(() => (matchMedia('(pointer: coarse)').matches ? 1 : 3));

let supported: boolean | undefined;
export function hasWebgl(): boolean {
  if (supported === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2');
    supported = gl !== null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return supported;
}
