import { atom } from 'nanostores';

/** Lo que el formulario de contacto le cuenta a la grabadora ASCII. */
export interface Recorder {
  /** Cinta usada, de 0 a 1. */
  used: number;
  /** Aumenta con cada tecla; un borrador recuperado no la cambia. */
  strokes: number;
  /** El correo ya se abrió: la cinta se rebobina. */
  ready: boolean;
}

export const recorder = atom<Recorder>({ used: 0, strokes: 0, ready: false });
