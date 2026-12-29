/** Portadas originales. Cada una alude a un álbum y a lo que hace su proyecto. */
import { coil } from './coil';
import { currents } from './currents';
import { handshake } from './handshake';
import { owl } from './owl';
import { prism } from './prism';
import { pulse } from './pulse';
import { stands } from './stands';

export { COVER_SIZE } from './shared';

const drawings = {
  handshake,
  currents,
  pulse,
  prism,
  coil,
  owl,
  stands,
} satisfies Record<string, () => string>;

export type CoverMotif = keyof typeof drawings;
export const COVER_MOTIFS = Object.keys(drawings) as [CoverMotif, ...CoverMotif[]];

/** Contenido del SVG; `Cover.astro` pone el marco y los colores. */
export const coverMarkup = (motif: CoverMotif) => drawings[motif]();
