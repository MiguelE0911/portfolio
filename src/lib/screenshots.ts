import type { ImageMetadata } from 'astro';
import type { Locale } from '@/i18n/routes';
import formulario from '@/assets/samples/formulario.png';
import movil from '@/assets/samples/movil.png';
import panel from '@/assets/samples/panel.png';
import tabla from '@/assets/samples/tabla.png';
import type { Project } from './projects';

export interface Screenshot {
  src: ImageMetadata;
  /** Qué se ve, para quien no puede ver la imagen. */
  alt: string;
  /** Pie breve, visible junto a la captura. */
  caption: string;
}

const samples: Record<Locale, Screenshot[]> = {
  es: [
    { src: panel, caption: 'Panel principal', alt: 'Imagen de ejemplo de un panel con gráficas' },
    { src: tabla, caption: 'Lista de registros', alt: 'Imagen de ejemplo de una tabla' },
    { src: movil, caption: 'Vista móvil', alt: 'Imagen de ejemplo de una aplicación móvil' },
    { src: formulario, caption: 'Formulario', alt: 'Imagen de ejemplo de un formulario' },
  ],
  en: [
    { src: panel, caption: 'Main dashboard', alt: 'Sample image of a dashboard with charts' },
    { src: tabla, caption: 'Record list', alt: 'Sample image of a table' },
    { src: movil, caption: 'Mobile view', alt: 'Sample image of a mobile app' },
    { src: formulario, caption: 'Form', alt: 'Sample image of a form' },
  ],
};

/**
 * Capturas de un proyecto. Mientras no tenga, se muestran las de ejemplo, salvo en el sitio
 * publicado: allí no debe aparecer una interfaz que no es la real.
 */
export function screenshotsOf(project: Project, locale: Locale): Screenshot[] {
  const { screenshots } = project.data;
  if (screenshots.length) return screenshots;
  return process.env['VERCEL_ENV'] === 'production' ? [] : samples[locale];
}
