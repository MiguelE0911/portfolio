import { createAsciiCanvas } from '@/lib/ascii/canvas';
import { sampleBrightness } from '@/lib/ascii/image';
import { onTick } from '@/lib/ticker';
import { readToken } from '@/lib/visuals/theme';
import type { VisualModule } from '@/lib/visuals/types';
import { COLUMNS, coverFrame, ROWS, type Point } from './reveal';

const SAMPLES = 4;
/** Refuerza los trazos finos, que al promediar cada celda quedan tenues. */
const GAIN = 1.8;

/** Reduce el SVG a una cuadrícula de brillo: sirve para cualquier motivo. */
async function readBrightness(svg: SVGElement): Promise<Float32Array> {
  const [width, height] = [COLUMNS * SAMPLES, ROWS * SAMPLES];
  const copy = svg.cloneNode(true) as SVGElement;
  copy.removeAttribute('class');
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(width));
  copy.setAttribute('height', String(height));
  copy.setAttribute('preserveAspectRatio', 'none');
  copy.setAttribute('style', 'color:white;--sleeve:black');
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();

  return sampleBrightness(image, COLUMNS, ROWS, SAMPLES).map((value) => Math.min(1, value * GAIN));
}

/** La portada vectorial se vuelve ASCII al señalarla o, con `data-reveal="auto"`, sola. */
export const mount: VisualModule['mount'] = async ({ host, quality }) => {
  const stage = host.closest('visual-stage')!;
  const auto = stage.getAttribute('data-reveal') === 'auto';
  const brightness = await readBrightness(stage.querySelector('svg')!);

  let progress = 0;
  let target = 0;
  let time = 0;
  let running = false;
  let origin: Point = { x: 1, y: 0.5 };
  let pointer: Point | undefined;
  let stop: (() => void) | undefined;

  const draw = () => surface.draw(coverFrame(brightness, progress, origin, time, pointer));
  const surface = createAsciiCanvas(host, COLUMNS, () => queueMicrotask(draw), ROWS);
  const refreshTheme = () => {
    const ink = readToken('sleeve-ink');
    surface.setColors(ink, ink, readToken('sleeve'));
    draw();
  };
  refreshTheme();

  const halt = () => {
    stop?.();
    stop = undefined;
  };
  const start = () => {
    if (!running || (!target && !progress)) return;
    stop ??= onTick(
      (delta) => {
        time += delta;
        const step = delta / 0.7;
        progress = target ? Math.min(1, progress + step) : Math.max(0, progress - step);
        draw();
        if (!target && !progress) halt();
      },
      quality === 'full' ? 24 : 12,
    );
  };

  const locate = (event: PointerEvent): Point => {
    const box = host.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    };
  };
  const enter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    if (!progress) origin = locate(event);
    target = 1;
    start();
  };
  const move = (event: PointerEvent) => (pointer = locate(event));
  const leave = () => {
    pointer = undefined;
    if (!auto) target = 0;
  };
  host.addEventListener('pointerenter', enter);
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerleave', leave);

  // Deja terminar el viaje de la portada antes de transformarla.
  const timer = auto
    ? setTimeout(() => {
        target = 1;
        start();
      }, 1100)
    : undefined;

  return {
    pause() {
      running = false;
      halt();
    },
    resume() {
      running = true;
      start();
    },
    refreshTheme,
    destroy() {
      clearTimeout(timer);
      halt();
      host.removeEventListener('pointerenter', enter);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      surface.destroy();
    },
  };
};
