import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderFrame, rowsFor, toChar } from '@/lib/ascii/engine';
import { resolveQuality } from '@/lib/preferences';
import { onTick } from '@/lib/ticker';
import { createSlots } from '@/lib/visuals/webgl-slots';
import { neighbour } from '@/stores/player';

describe('calidad de animación', () => {
  const capable = { reducedMotion: false, saveData: false, memory: 8, cores: 8 };
  it('se adapta al equipo', () => {
    expect(resolveQuality('auto', capable)).toBe('full');
    expect(resolveQuality('auto', { ...capable, memory: undefined, cores: undefined })).toBe(
      'full',
    );
    expect(resolveQuality('auto', { ...capable, saveData: true })).toBe('light');
    expect(resolveQuality('auto', { ...capable, cores: 4 })).toBe('light');
    expect(resolveQuality('auto', { ...capable, reducedMotion: true })).toBe('static');
  });
  it('la elección del visitante manda', () => {
    expect(resolveQuality('full', { ...capable, reducedMotion: true })).toBe('full');
  });
});

describe('motor ASCII', () => {
  it('limita la intensidad a la escala', () => {
    expect([toChar(-1), toChar(0), toChar(1), toChar(9)]).toEqual([' ', ' ', '@', '@']);
  });
  it('separa el acento y respeta las dimensiones', () => {
    const frame = renderFrame((x) => ({ value: 1, accent: x > 0 }), 10, 0);
    expect(frame.base).toHaveLength(rowsFor(10));
    expect(frame.base[0]).toBe('@@@@@     ');
    expect(frame.accent[0]).toBe('     @@@@@');
  });
});

describe('cupos WebGL', () => {
  const owner = (visible: boolean) => ({ isVisible: () => visible, evict: vi.fn() });
  it('desaloja la pieza oculta, nunca la visible', () => {
    const slots = createSlots(() => 1);
    const [hidden, shown, late] = [owner(false), owner(true), owner(true)];
    expect(slots.acquire(hidden)).toBe(true);
    expect(slots.acquire(shown)).toBe(true);
    expect(hidden.evict).toHaveBeenCalledOnce();
    expect(slots.acquire(late)).toBe(false);
    slots.release(shown);
    expect(slots.acquire(late)).toBe(true);
  });
});

describe('reloj compartido', () => {
  let frames: FrameRequestCallback[] = [];
  let now = 0;
  const advance = (ms: number) => {
    now += ms;
    const pending = frames;
    frames = [];
    pending.forEach((f) => f(now));
  };
  beforeEach(() => {
    frames = [];
    now = 0;
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
    vi.stubGlobal('cancelAnimationFrame', () => (frames = []));
    vi.spyOn(performance, 'now').mockImplementation(() => now);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('usa un solo bucle, respeta los FPS y se apaga sin suscriptores', () => {
    const [fast, slow] = [vi.fn(), vi.fn()];
    const stops = [onTick(fast), onTick(slow, 10)];
    expect(frames).toHaveLength(1);
    for (let i = 0; i < 20; i++) advance(20);
    expect(fast).toHaveBeenCalledTimes(20);
    expect(slow).toHaveBeenCalledTimes(4);
    stops.forEach((stop) => stop());
    expect(frames).toHaveLength(0);
  });
});

it('los discos vecinos dan la vuelta', () => {
  const discs = ['a', 'b', 'c'].map((slug) => ({ slug, title: slug }));
  expect(neighbour(discs, 'c', 1)?.slug).toBe('a');
  expect(neighbour(discs, 'a', -1)?.slug).toBe('c');
  expect(neighbour(discs, null, 1)?.slug).toBe('a');
});
