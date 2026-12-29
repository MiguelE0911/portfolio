import type { Score } from '../types';
import { coresync } from './coresync';
import { devmatch } from './devmatch';
import { duinovisor } from './duinovisor';
import { fortyFiveJewelry } from './forty-five-jewelry';
import { kobra } from './kobra';
import { sigbc } from './sigbc';
import { vuelto } from './vuelto';

/** Melodía original de cada proyecto, por slug. */
export const scores: Record<string, () => Score> = {
  devmatch,
  vuelto,
  coresync,
  duinovisor,
  kobra,
  'forty-five-jewelry': fortyFiveJewelry,
  sigbc,
};
