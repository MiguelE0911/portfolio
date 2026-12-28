import { onTick } from '@/lib/ticker';
import type { VisualModule } from '@/lib/visuals/types';
import { COLUMNS } from './sampler';
import { createParticles, GO, GO_RATIO, stepParticles } from './particles';

const FONT = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
/** Tiempo sobre la estrella, en segundos, hasta que aparecen los ゴゴゴ. */
const HOLD = 0.7;
const GO_LIFE = 2.6;
const MAX_GO = 4;

interface Menace {
  x: number;
  y: number;
  size: number;
  age: number;
}

/** Marca de los Joestar: se dispersa al acercarse y, si se insiste, amenaza. */
export const mount: VisualModule['mount'] = ({ host, quality }) => {
  const particles = createParticles();
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  host.append(canvas);
  const ctx = canvas.getContext('2d')!;
  const controller = new AbortController();
  const { signal } = controller;

  let color = '';
  let size = 0;
  let pointer: { x: number; y: number } | undefined;
  let held = 0;
  let next = 0;
  let count = 0;
  let menace: Menace[] = [];
  let stop: (() => void) | undefined;

  function draw() {
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${size}px ${FONT}`;
    // La estrella se atenúa para que los ゴ se lean por encima.
    ctx.globalAlpha = menace.length ? 0.55 : 1;
    for (const p of particles) ctx.fillText(p.char, p.x * width, p.y * height);

    for (const go of menace) {
      const cell = (go.size * width) / GO.length;
      const shake = () => (Math.random() - 0.5) * cell * 0.5;
      const [left, top] = [go.x * width + shake(), go.y * height + shake()];
      ctx.globalAlpha = Math.min(1, go.age * 5, (GO_LIFE - go.age) * 2);
      ctx.font = `800 ${cell * 1.25}px ${FONT}`;
      GO.forEach((line, row) => {
        [...line].forEach((dot, column) => {
          if (dot === '#') {
            ctx.fillText('#', left + column * cell * GO_RATIO * 1.15, top + row * cell);
          }
        });
      });
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.font = `600 100px ${FONT}`;
    size = canvas.width / COLUMNS / (ctx.measureText('0').width / 100);
    draw();
  }

  function spawn() {
    // Alterna los lados, como en las viñetas.
    const left = count++ % 2 === 0;
    menace.push({
      x: left ? 0.03 + Math.random() * 0.1 : 0.72 + Math.random() * 0.08,
      y: 0.62 + Math.random() * 0.18,
      size: 0.2 + Math.random() * 0.08,
      age: 0,
    });
  }

  function advance(delta: number) {
    stepParticles(particles, delta, pointer);
    held = pointer ? held + delta : 0;
    next -= delta;
    if (held > HOLD && next <= 0 && menace.length < MAX_GO) {
      spawn();
      next = 0.75;
    }
    for (const go of menace) {
      go.age += delta;
      go.y -= delta * 0.2;
    }
    menace = menace.filter((go) => go.age < GO_LIFE);
    draw();
  }

  const locate = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    pointer = {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    };
  };
  host.addEventListener('pointermove', locate, { signal });
  host.addEventListener(
    'pointerdown',
    (event) => {
      locate(event);
      // Un toque no permite insistir: los ゴ salen enseguida.
      for (let i = menace.length; i < 2; i++) spawn();
    },
    { signal },
  );
  for (const type of ['pointerleave', 'pointercancel'] as const) {
    host.addEventListener(type, () => (pointer = undefined), { signal });
  }

  const refreshTheme = () => {
    color = getComputedStyle(host).color;
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  refreshTheme();

  const pause = () => {
    stop?.();
    stop = undefined;
  };
  return {
    pause,
    resume() {
      stop ??= onTick(advance, quality === 'full' ? 40 : 20);
    },
    refreshTheme,
    destroy() {
      pause();
      controller.abort();
      observer.disconnect();
      canvas.remove();
    },
  };
};
