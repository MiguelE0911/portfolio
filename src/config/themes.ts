/**
 * Único lugar donde se definen los colores del sitio.
 *
 * - Para cambiar el tono principal: edita `DEFAULT_VINYL` o el `hue` de un vinilo.
 * - Para ofrecer otro color al visitante: añade una entrada a `VINYLS`.
 *
 * `npm run test:unit` comprueba que toda combinación cumpla el contraste WCAG AA.
 */
export const VINYLS = [
  { id: 'purple', hue: 305, chroma: 1, name: { es: 'Morado', en: 'Purple' } },
  { id: 'green', hue: 135, chroma: 1, name: { es: 'Verde', en: 'Green' } },
  { id: 'red', hue: 25, chroma: 1, name: { es: 'Rojo', en: 'Red' } },
  { id: 'blue', hue: 250, chroma: 0.9, name: { es: 'Azul', en: 'Blue' } },
  { id: 'black', hue: 300, chroma: 0.08, name: { es: 'Negro', en: 'Black' } },
] as const;

export type VinylId = (typeof VINYLS)[number]['id'];
export const DEFAULT_VINYL: VinylId = 'purple';

/** Luminosidad y croma OKLCH. El tono siempre lo aporta el vinilo. */
type Tone = readonly [lightness: number, chroma: number];
interface Token {
  light: Tone;
  dark: Tone;
}

export const TOKENS = {
  surface: { light: [0.965, 0.014], dark: [0.165, 0.028] },
  raised: { light: [0.925, 0.024], dark: [0.225, 0.04] },
  line: { light: [0.8, 0.04], dark: [0.38, 0.055] },
  text: { light: [0.21, 0.045], dark: [0.955, 0.012] },
  muted: { light: [0.43, 0.05], dark: [0.76, 0.035] },
  accent: { light: [0.45, 0.19], dark: [0.77, 0.15] },
  'on-accent': { light: [0.98, 0.01], dark: [0.17, 0.04] },
  /** Fondo de las portadas: siempre profundo, en claro y en oscuro. */
  sleeve: { light: [0.36, 0.15], dark: [0.33, 0.14] },
  'sleeve-ink': { light: [0.84, 0.11], dark: [0.8, 0.13] },
} as const satisfies Record<string, Token>;

export type TokenName = keyof typeof TOKENS;

const tone = ([l, c]: Tone) => `oklch(${l} calc(${c} * var(--chroma)) var(--hue))`;

/** CSS crítico que el layout inserta en `<head>`. */
export function themeCss(): string {
  const base = VINYLS.find((v) => v.id === DEFAULT_VINYL)!;
  const tokens = Object.entries(TOKENS)
    .map(([name, t]) => `--${name}:light-dark(${tone(t.light)},${tone(t.dark)})`)
    .join(';');
  const vinyls = VINYLS.map(
    (v) => `:root[data-vinyl=${v.id}]{--hue:${v.hue};--chroma:${v.chroma}}`,
  ).join('');
  return (
    `:root{color-scheme:light dark;--hue:${base.hue};--chroma:${base.chroma};${tokens}}` +
    `:root[data-mode=light]{color-scheme:light}:root[data-mode=dark]{color-scheme:dark}${vinyls}`
  );
}
