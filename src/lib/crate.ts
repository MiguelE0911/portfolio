/** Cuentas de la caja y el carrusel, sin DOM. `position` es el disco al frente, con decimales. */

/** Con menos discos, no hay uno para cada lado del carrusel. */
const MIN_LOOP = 3;

export const loops = (count: number) => count >= MIN_LOOP;

/** Resto siempre positivo. */
export const modulo = (value: number, count: number) => ((value % count) + count) % count;

/** Distancia por el camino corto en una vuelta de `count` discos. */
export function wrapDistance(distance: number, count: number): number {
  if (!loops(count)) return distance;
  const wrapped = modulo(distance, count);
  return wrapped > count / 2 ? wrapped - count : wrapped;
}

export interface Placement {
  /** Distancia al frente; negativa si el disco ya pasó. */
  distance: number;
  /** Orden de apilado: mayor queda encima. */
  layer: number;
  opacity: number;
}

/** En la caja, los discos que ya pasaron caen hacia delante y desaparecen. */
export function cratePlacement(index: number, position: number): Placement {
  const distance = index - position;
  return {
    distance,
    layer: 50 - Math.round(distance),
    opacity: Math.min(1, Math.max(0, (distance + 1) * 2.5)),
  };
}

/** En el carrusel, los discos dan la vuelta y se desvanecen al cambiar de extremo. */
export function carouselPlacement(index: number, position: number, count: number): Placement {
  const distance = wrapDistance(index - position, count);
  const edge = loops(count) ? (count / 2 - Math.abs(distance)) * 2 : 1;
  return {
    distance,
    layer: 50 - Math.round(Math.abs(distance) * 2),
    opacity: Math.min(1, Math.max(0, edge)),
  };
}

/** Destino al pasar al vecino: la caja vuelve al inicio; el carrusel sigue girando. */
export function stepTarget(target: number, step: number, count: number, endless: boolean): number {
  const next = target + step;
  return endless && loops(count) ? next : modulo(next, count);
}

/** Dónde se asienta un arrastre: el disco más cercano según el impulso. */
export function settle(position: number, velocity: number, count: number, endless: boolean) {
  const landing = Math.round(position + Math.max(-1.5, Math.min(1.5, velocity * 0.18)));
  return endless && loops(count) ? landing : Math.max(0, Math.min(count - 1, landing));
}

/** Se emite en `document` cuando el filtro cambia qué proyectos se ven. */
export const FILTER_EVENT = 'projects:filter';
/** Se emite en `document` cada vez que un disco pasa al frente; `detail` es la velocidad. */
export const RIFFLE_EVENT = 'projects:riffle';
