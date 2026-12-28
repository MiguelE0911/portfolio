import { readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { LOCALES, projectPath } from '@/i18n/routes';
import { COVER_MOTIFS, coverMarkup } from '@/lib/covers';
import { durationOf, PERCUSSION, VOICES } from '@/lib/music/types';
import { scores } from '@/lib/music/scores';
import { findParityIssues } from '@/lib/parity';
import type { Project } from '@/lib/projects';
import { screenshotsOf } from '@/lib/screenshots';

const files = (locale: string) => readdirSync(`src/content/projects/${locale}`).sort();
const entry = (id: string, year = 2026) => ({ id, data: { year } });

describe('contenido', () => {
  it('cada proyecto existe en ambos idiomas', () => {
    expect(files('es').length).toBeGreaterThan(0);
    expect(files('en')).toEqual(files('es'));
  });
  it('detecta traducciones ausentes y datos que no coinciden', () => {
    expect(findParityIssues([entry('es/a'), entry('en/a')])).toEqual([]);
    expect(findParityIssues([entry('es/a')])).toEqual(['Falta en/a.md']);
    expect(findParityIssues([entry('es/a'), entry('en/a', 2025)])).toHaveLength(1);
  });
  it('exige las mismas capturas en ambos idiomas', () => {
    const shots = (id: string, ...files: string[]) => ({
      id,
      data: { screenshots: files.map((src) => ({ src, alt: id, caption: id })) },
    });
    expect(findParityIssues([shots('es/a', '1'), shots('en/a', '1')])).toEqual([]);
    expect(findParityIssues([shots('es/a', '1', '2'), shots('en/a', '1')])).toHaveLength(1);
  });
  it('las capturas de ejemplo nunca llegan al sitio publicado', () => {
    const project = { data: { screenshots: [] } } as unknown as Project;
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(screenshotsOf(project, 'es')).toEqual([]);
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(screenshotsOf(project, 'es').length).toBeGreaterThan(0);
    vi.unstubAllEnvs();
  });
  it('las rutas son equivalentes entre idiomas', () => {
    expect(LOCALES.map((l) => projectPath(l, 'kobra'))).toEqual([
      '/proyectos/kobra/',
      '/en/projects/kobra/',
    ]);
  });
});

describe.each(COVER_MOTIFS)('portada %s', (motif) => {
  it('es estable, válida y solo usa los colores del sitio', () => {
    const markup = coverMarkup(motif);
    expect(coverMarkup(motif)).toBe(markup);
    expect(markup).not.toMatch(/NaN|undefined|Infinity/);
    // Sin identificadores ni colores sueltos: puede repetirse en la página y volverse ASCII.
    expect(markup).not.toMatch(/ id=|#[0-9a-f]{3}/i);
    expect(markup.match(/var\(--(?!sleeve\))/)).toBeNull();
  });
});

it('cada proyecto tiene su melodía', () => {
  expect(
    Object.keys(scores)
      .map((slug) => `${slug}.md`)
      .sort(),
  ).toEqual(files('es'));
});

describe.each(Object.entries(scores))('melodía de %s', (_, compose) => {
  const score = compose();
  it('es estable y dura lo suficiente para no cansar', () => {
    expect(compose()).toEqual(score);
    expect(durationOf(score)).toBeGreaterThanOrEqual(40);
  });
  it('acompaña la lectura: lenta, espaciada y sin notas estridentes', () => {
    expect(score.bpm).toBeLessThanOrEqual(90);
    const melodic = score.notes.filter((note) => !PERCUSSION.includes(note.voice));
    expect(melodic.length / durationOf(score)).toBeLessThan(5);
    for (const note of score.notes) {
      expect(VOICES).toContain(note.voice);
      expect(note.beat).toBeGreaterThanOrEqual(0);
      expect(note.beat).toBeLessThan(score.beats);
      expect(note.velocity).toBeLessThanOrEqual(0.65);
    }
    for (const note of melodic) {
      expect(note.pitch).toBeGreaterThanOrEqual(36);
      expect(note.pitch).toBeLessThanOrEqual(91);
    }
  });
});
