import { describe, expect, it } from 'vitest';
import { renderFrame } from '@/lib/ascii/engine';
import { carouselPlacement, cratePlacement, settle, stepTarget, wrapDistance } from '@/lib/crate';
import { angleDelta } from '@/lib/spin';
import { coverFrame, COLUMNS, ROWS } from '@/visuals/ascii-cover/reveal';
import * as cassette from '@/visuals/ascii-cassette/sampler';
import { raiseDust, stepDust, type Mote } from '@/visuals/ascii-dust/motes';
import * as equalizer from '@/visuals/ascii-equalizer/sampler';
import { createParticles, stepParticles } from '@/visuals/ascii-star/particles';
import { ARM_REST, armAngle, bandAt, stylus } from '@/visuals/half-record/geometry';
import { STAR, starDepth } from '@/lib/joestar';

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
});

describe('casete 3D', () => {
  it('cambia al girar y muestra dos lados distintos', () => {
    const draw = (yaw: number) =>
      renderFrame(
        cassette.cassetteSampler(yaw, 0, 0),
        cassette.COLUMNS,
        0,
        cassette.ROWS,
      ).accent.join('\n');
    expect(draw(0)).not.toBe(draw(0.6));
    expect(draw(0)).not.toBe(draw(Math.PI));
  });
  it('se ve a través del eje de los carretes, pero no de la carcasa', () => {
    const sample = cassette.cassetteSampler(0, 0, 0);
    expect(sample(0.345, -0.034, 0).value).toBe(0);
    expect(sample(0.8, 0, 0).value).toBeGreaterThan(0);
    expect(sample(0.99, 0, 0).value).toBe(0);
  });
});

describe('estrella Joestar', () => {
  it('tiene cinco puntas desiguales', () => {
    const lengths = STAR.filter((_, i) => i % 2 === 0).map(([x, y]) => Math.hypot(x, y));
    expect(lengths).toHaveLength(5);
    expect(Math.max(...lengths) / Math.min(...lengths)).toBeGreaterThan(1.15);
    expect(starDepth(0, 0)).toBeGreaterThan(0);
    expect(starDepth(0.9, 0)).toBeLessThan(0);
  });
  it('se dispersa con el puntero y vuelve a formarse', () => {
    const particles = createParticles();
    const spread = () =>
      Math.max(...particles.map((p) => Math.hypot(p.x - p.homeX, p.y - p.homeY)));
    for (let i = 0; i < 20; i++) stepParticles(particles, 0.05, { x: 0.5, y: 0.5 });
    expect(spread()).toBeGreaterThan(0.05);
    for (let i = 0; i < 60; i++) stepParticles(particles, 0.05);
    expect(spread()).toBeLessThan(0.002);
  });
});

describe('brazo y surcos', () => {
  const fromCenter = (angle: number) => {
    const { x, y } = stylus(angle);
    return Math.hypot(x - 200, y - 100);
  };
  it('avanza del borde a la etiqueta y reposa fuera del disco', () => {
    expect(fromCenter(armAngle(0))).toBeCloseTo((112 / 120) * 96, 1);
    expect(fromCenter(armAngle(1))).toBeCloseTo((46 / 120) * 96, 1);
    expect(armAngle(2)).toBe(armAngle(1));
    expect(fromCenter(ARM_REST)).toBeGreaterThan(96);
  });
  it('la primera banda es la exterior', () => {
    expect(bandAt(113, 5)).toBe(0);
    expect(bandAt(49, 5)).toBe(4);
    expect(bandAt(20, 5)).toBe(-1);
  });
});

it('el polvo se limita y termina por agotarse', () => {
  let motes: Mote[] = [];
  for (let i = 0; i < 10; i++) raiseDust(motes, 0.25, 50);
  expect(motes.length).toBeLessThanOrEqual(90);
  for (let i = 0; i < 40; i++) motes = stepDust(motes, 0.05);
  expect(motes).toHaveLength(0);
});
