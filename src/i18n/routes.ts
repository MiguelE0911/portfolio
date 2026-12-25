export const LOCALES = ['es', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'es';

export const otherLocale = (locale: Locale): Locale => (locale === 'es' ? 'en' : 'es');

export const homePath = (locale: Locale) => (locale === 'es' ? '/' : '/en/');

export const projectPath = (locale: Locale, slug: string) =>
  locale === 'es' ? `/proyectos/${slug}/` : `/en/projects/${slug}/`;

/** Anclas de la página de inicio, iguales en ambos idiomas. */
export const SECTIONS = { projects: 'proyectos', about: 'sobre-mi', contact: 'contacto' } as const;

export const sectionPath = (locale: Locale, section: keyof typeof SECTIONS) =>
  `${homePath(locale)}#${SECTIONS[section]}`;
