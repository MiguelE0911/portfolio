import { VINYLS } from '@/config/themes';

export const STORAGE_PREFIX = 'portfolio:';

export const MODES = ['system', 'light', 'dark'] as const;
export type Mode = (typeof MODES)[number];

export const QUALITIES = ['auto', 'static', 'light', 'full'] as const;
export type Quality = (typeof QUALITIES)[number];
export type ResolvedQuality = Exclude<Quality, 'auto'>;

/** Formas de recorrer los proyectos. Sin JavaScript siempre se ve la cuadrícula. */
export const VIEWS = ['crate', 'carousel', 'grid'] as const;
export type View = (typeof VIEWS)[number];
export const DEFAULT_VIEW: View = 'crate';

export interface DeviceHints {
  reducedMotion: boolean;
  saveData: boolean;
  /** GB aproximados; no todos los navegadores lo informan. */
  memory: number | undefined;
  cores: number | undefined;
}

export function resolveQuality(preference: Quality, hints: DeviceHints): ResolvedQuality {
  if (preference !== 'auto') return preference;
  if (hints.reducedMotion) return 'static';
  if (hints.saveData || (hints.memory ?? 8) <= 4 || (hints.cores ?? 8) <= 4) return 'light';
  return 'full';
}

/** Se ejecuta en <head> antes de pintar para que no parpadee el tema. */
export const bootScript = `(()=>{const a=()=>{const d=document.documentElement.dataset;d.view='${DEFAULT_VIEW}';try{const g=k=>localStorage.getItem('${STORAGE_PREFIX}'+k),v=g('vinyl'),m=g('mode'),w=g('view');if(${JSON.stringify(
  VINYLS.map((v) => v.id),
)}.includes(v))d.vinyl=v;if(m==='light'||m==='dark')d.mode=m;if(${JSON.stringify(VIEWS)}.includes(w))d.view=w;if(g('quality')==='static')d.quality='static'}catch{}};a();document.addEventListener('astro:after-swap',a)})()`;
