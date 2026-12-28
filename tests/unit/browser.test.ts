import { describe, expect, it } from 'vitest';
import { renderFrame } from '@/lib/ascii/engine';
import { carouselPlacement, cratePlacement, settle, stepTarget, wrapDistance } from '@/lib/crate';
import { angleDelta } from '@/lib/spin';
import { coverFrame, COLUMNS, ROWS } from '@/visuals/ascii-cover/reveal';
import * as equalizer from '@/visuals/ascii-equalizer/sampler';
import * as walkman from '@/visuals/ascii-walkman/sampler';

describe('caja y carrusel', () => {
  it('en la caja, el disco que pasa cae y desaparece', () => {
    expect(cratePlacement(2, 2)).toEqual({ distance: 0, layer: 50, opacity: 1 });
    expect(cratePlacement(1, 2).opacity).toBe(0);
    expect(cratePlacement(1, 2).layer).toBeGreaterThan(cratePlacement(3, 2).layer);
  });
  it('en el carrusel, los discos dan la vuelta por el lado corto', () => {
    expect(wrapDistance(5, 6)).toBe(-1);
    expect(wrapDistance(-5, 6)).toBe(1);
    expect(wrapDistance(-1, 2)).toBe(-1);
    expect(carouselPlacement(3, 0, 6).opacity).toBe(0);
    expect(carouselPlacement(1, 0, 3).opacity).toBe(1);
  });
  it('los extremos: la caja reinicia y el carrusel sigue', () => {
    expect(stepTarget(5, 1, 6, false)).toBe(0);
    expect(stepTarget(0, -1, 6, false)).toBe(5);
    expect(stepTarget(5, 1, 6, true)).toBe(6);
  });
  it('un arrastre termina en un disco existente', () => {
    expect(settle(5.4, 12, 6, false)).toBe(5);
    expect(settle(-0.4, -12, 6, false)).toBe(0);
    expect(settle(1.2, 5, 6, false)).toBe(2);
  });
});

it('el giro toma el camino corto al cruzar ±π', () => {
  expect(angleDelta(3, -3)).toBeCloseTo(Math.PI * 2 - 6);
  expect(angleDelta(-3, 3)).toBeCloseTo(6 - Math.PI * 2);
});

describe('piezas ASCII', () => {
  it('la portada empieza transparente y termina cubierta', () => {
    const brightness = new Float32Array(COLUMNS * ROWS).fill(1);
    const covered = (progress: number, x: number, y: number) =>
      coverFrame(brightness, progress, { x, y }, 0)
        .background!.flatMap((row) => [...row])
        .reduce((sum, cell) => sum + cell, 0);
    expect(covered(0, 0, 0)).toBe(0);
    expect(covered(0.3, 0, 0)).toBeGreaterThan(0);
    expect(covered(1, 0, 0)).toBe(COLUMNS * ROWS);
  });
  it('el ecualizador se mueve más con un disco puesto', () => {
    const total = (energy: number) =>
      equalizer.levelsAt(2, energy).reduce((sum, level) => sum + level, 0);
    expect(total(1)).toBeGreaterThan(total(0) * 1.5);
    const { COLUMNS: columns, ROWS: rows } = equalizer;
    const frame = renderFrame(equalizer.equalizerSampler([1]), columns, 0, rows);
    expect(frame.base).toHaveLength(rows);
    expect(frame.accent[0]!.trim()).not.toBe('');
  });
  it('los carretes del walkman giran', () => {
    const draw = (turn: number) => renderFrame(walkman.walkmanSampler, walkman.COLUMNS, turn);
    expect(draw(0).accent).not.toEqual(draw(0.5).accent);
    expect(draw(0).base.slice(0, 10)).toEqual(draw(0.5).base.slice(0, 10));
  });
});
