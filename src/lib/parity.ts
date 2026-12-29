import { LOCALES } from '@/i18n/routes';

interface LocalizedEntry {
  id: string;
  data: Record<string, unknown>;
}

/** Datos que no se traducen y deben coincidir entre idiomas. */
const SHARED = [
  'order',
  'year',
  'cover',
  'tribute',
  'languages',
  'stack',
  'repo',
  'demo',
  'download',
] as const;

/** Rutas de las capturas: sus textos se traducen, pero las imágenes son las mismas. */
function imagesOf({ data }: LocalizedEntry): string {
  const shots = (data['screenshots'] ?? []) as { src: unknown }[];
  return JSON.stringify(shots.map((shot) => shot.src));
}

/** Devuelve los desajustes entre las versiones de cada proyecto. Vacío si todo coincide. */
export function findParityIssues(entries: readonly LocalizedEntry[]): string[] {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const slugs = new Set(entries.map((e) => e.id.split('/')[1]!));
  const issues: string[] = [];
  for (const slug of slugs) {
    const versions = LOCALES.map((locale) => byId.get(`${locale}/${slug}`));
    LOCALES.forEach((locale, i) => {
      if (!versions[i]) issues.push(`Falta ${locale}/${slug}.md`);
    });
    const [first, second] = versions;
    if (!first || !second) continue;
    if (imagesOf(first) !== imagesOf(second)) {
      issues.push(`${slug}: "screenshots" no usa las mismas imágenes en ambos idiomas`);
    }
    for (const key of SHARED) {
      if (JSON.stringify(first.data[key]) !== JSON.stringify(second.data[key])) {
        issues.push(`${slug}: "${key}" no coincide entre idiomas`);
      }
    }
  }
  return issues;
}
