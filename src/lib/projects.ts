import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n/routes';
import { findParityIssues } from './parity';

export type Project = CollectionEntry<'projects'>;

export const slugOf = (project: Project) => project.id.split('/')[1]!;

/** Proyectos de un idioma, en orden. Detiene el build si falta alguna traducción. */
export async function getProjects(locale: Locale): Promise<Project[]> {
  const all = await getCollection('projects');
  const issues = findParityIssues(all);
  if (issues.length) throw new Error(`Contenido incompleto:\n- ${issues.join('\n- ')}`);
  return all
    .filter((project) => project.id.startsWith(`${locale}/`))
    .sort((a, b) => a.data.order - b.data.order);
}
