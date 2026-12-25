import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COVER_MOTIFS } from './lib/cover';

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '{es,en}/*.md' }),
  schema: z.object({
    title: z.string(),
    /** Una frase: qué es. Se usa en la portada y como descripción para buscadores. */
    summary: z.string().max(160),
    /** Posición en la discografía; 1 va primero. */
    order: z.number().int().positive(),
    year: z.number().int(),
    cover: z.enum(COVER_MOTIFS),
    /** Lenguajes principales: alimentan el filtro. */
    languages: z.array(z.string()).min(1),
    stack: z.array(z.string()).min(1),
    role: z.string().optional(),
    tracks: z.array(z.string()).min(2),
    repo: z.url().optional(),
    demo: z.url().optional(),
  }),
});

export const collections = { projects };
