import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LOCALES, projectPath } from '@/i18n/routes';
import { COVER_MOTIFS, coverMarkup } from '@/lib/cover';
import { findParityIssues } from '@/lib/parity';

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
  it('las rutas son equivalentes entre idiomas', () => {
    expect(LOCALES.map((l) => projectPath(l, 'kobra'))).toEqual([
      '/proyectos/kobra/',
      '/en/projects/kobra/',
    ]);
  });
});

describe.each(COVER_MOTIFS)('portada %s', (motif) => {
  it('es determinista, distinta según la semilla y válida', () => {
    expect(coverMarkup(motif, 'a')).toBe(coverMarkup(motif, 'a'));
    expect(coverMarkup(motif, 'a')).not.toBe(coverMarkup(motif, 'b'));
    expect(coverMarkup(motif, 'a')).not.toMatch(/NaN|undefined|Infinity/);
  });
});
