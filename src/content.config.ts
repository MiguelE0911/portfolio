import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COVER_MOTIFS } from './lib/covers';

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '{es,en}/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Una frase: qué es. Se usa en la portada y como descripción para buscadores. */
      summary: z.string().max(160),
      /** Posición en la discografía; 1 va primero. */
      order: z.number().int().positive(),
      year: z.number().int(),
      cover: z.enum(COVER_MOTIFS),
      /** Álbum al que alude la portada. */
      tribute: z.object({ album: z.string(), artist: z.string() }),
      /** Lenguajes principales: alimentan el filtro. */
      languages: z.array(z.string()).min(1),
      stack: z.array(z.string()).min(1),
      role: z.string().optional(),
      tracks: z.array(z.string()).min(2),
      /** Capturas de la interfaz, en orden. Las imágenes son las mismas en ambos idiomas. */
      screenshots: z
        .array(z.object({ src: image(), alt: z.string().min(1), caption: z.string().max(60) }))
        .default([]),
      repo: z.url().optional(),
      demo: z.url().optional(),
      /** Descarga directa del instalador de Android. */
      download: z.url().optional(),
    }),
});

export const collections = { projects };
