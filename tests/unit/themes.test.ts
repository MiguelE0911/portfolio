import { describe, expect, it } from 'vitest';
import { DEFAULT_VINYL, TOKENS, VINYLS, themeCss, type TokenName } from '@/config/themes';
import { contrastRatio, oklchToLinearRgb } from '@/lib/contrast';

const PAIRS: [TokenName, TokenName, number][] = [
  ['text', 'surface', 4.5],
  ['text', 'raised', 4.5],
  ['muted', 'surface', 4.5],
  ['muted', 'raised', 4.5],
  ['accent', 'surface', 4.5],
  ['accent', 'raised', 4.5],
  ['on-accent', 'accent', 4.5],
  ['sleeve-ink', 'sleeve', 3],
];

describe.each(VINYLS)('vinilo $id', ({ hue, chroma }) => {
  describe.each(['light', 'dark'] as const)('%s', (mode) => {
    const color = (name: TokenName) => {
      const [l, c] = TOKENS[name][mode];
      return oklchToLinearRgb(l, c * chroma, hue);
    };
    it.each(PAIRS)('%s sobre %s cumple %d:1', (front, back, minimum) => {
      expect(contrastRatio(color(front), color(back))).toBeGreaterThanOrEqual(minimum);
    });
    it('el texto blanco se lee sobre la funda', () => {
      expect(contrastRatio([1, 1, 1], color('sleeve'))).toBeGreaterThanOrEqual(4.5);
    });
  });
});

it('la conversión de color coincide con valores conocidos', () => {
  expect(contrastRatio(oklchToLinearRgb(1, 0, 0), oklchToLinearRgb(0, 0, 0))).toBeCloseTo(21, 1);
  const [r, g, b] = oklchToLinearRgb(0.62796, 0.25768, 29.234); // rojo puro
  expect(r).toBeCloseTo(1, 2);
  expect(g).toBeCloseTo(0, 2);
  expect(b).toBeCloseTo(0, 2);
});

it('el CSS incluye el vinilo predeterminado y todos los tokens', () => {
  expect(VINYLS.some((v) => v.id === DEFAULT_VINYL)).toBe(true);
  for (const name of Object.keys(TOKENS)) expect(themeCss()).toContain(`--${name}:`);
});
