import { RIFFLE_EVENT } from '@/lib/crate';
import { onTick } from '@/lib/ticker';
import { readToken } from '@/lib/visuals/theme';
import type { VisualModule } from '@/lib/visuals/types';
import { raiseDust, stepDust, type Mote } from './motes';

/** Borde superior del disco delantero dentro del contenedor. */
const EDGE = 0.26;

/** Polvo que salta al barajar la caja. El reloj solo corre mientras quedan motas. */
export const mount: VisualModule['mount'] = ({ host, quality }) => {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  host.append(canvas);
  const ctx = canvas.getContext('2d')!;
  let motes: Mote[] = [];
  let color = readToken('sleeve-ink');
  let running = false;
  let stop: (() => void) | undefined;

  const resize = () => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(host.clientWidth * ratio);
    canvas.height = Math.round(host.clientHeight * ratio);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const halt = () => {
    stop?.();
    stop = undefined;
  };
  function advance(delta: number) {
    motes = stepDust(motes, delta);
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = color;
    ctx.font = `700 ${Math.max(14, width * 0.042)}px ui-monospace, Consolas, monospace`;
    for (const mote of motes) {
      ctx.globalAlpha = 1 - mote.age / mote.life;
      ctx.fillText(mote.char, mote.x * width, mote.y * height);
    }
    ctx.globalAlpha = 1;
    if (!motes.length) halt();
  }
  const onRiffle = (event: Event) => {
    if (!running) return;
    raiseDust(motes, EDGE, (event as CustomEvent<number>).detail);
    stop ??= onTick(advance, quality === 'full' ? 60 : 30);
  };
  document.addEventListener(RIFFLE_EVENT, onRiffle);

  return {
    pause() {
      running = false;
      motes = [];
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      halt();
    },
    resume: () => void (running = true),
    refreshTheme: () => void (color = readToken('sleeve-ink')),
    destroy() {
      halt();
      document.removeEventListener(RIFFLE_EVENT, onRiffle);
      observer.disconnect();
      canvas.remove();
    },
  };
};
