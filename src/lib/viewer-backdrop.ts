import { createAsciiCanvas } from './ascii/canvas';
import { CELL_ASPECT, toChar } from './ascii/engine';
import { sampleBrightness, stretch } from './ascii/image';
import { currentQuality } from './device';
import { approach } from './spin';
import { onTick } from './ticker';
import { readToken } from './visuals/theme';

/** Ancho de cada carácter en píxeles: grande, para que se lea como desenfoque. */
const CELL = 13;
/** Celdas de detalle de la imagen. Pocas: el resto lo rellena el suavizado. */
const BLUR = 14;

/** Fondo del visor: la captura ampliada y desenfocada, dibujada con caracteres que ondulan. */
export function createBackdrop(host: HTMLElement) {
  let columns = 0;
  let rows = 0;
  let values = new Float32Array();
  let goal = new Float32Array();
  let time = 0;
  let image: HTMLImageElement | undefined;
  let surface: ReturnType<typeof createAsciiCanvas> | undefined;

  function draw() {
    const base: string[] = [];
    for (let row = 0; row < rows; row++) {
      let line = '';
      for (let column = 0; column < columns; column++) {
        const wave = 0.14 * Math.sin(column * 0.17 + row * 0.24 - time * 1.1);
        line += toChar(values[row * columns + column]! * 0.75 + 0.12 + wave);
      }
      base.push(line);
    }
    surface?.draw({ base, accent: [] });
  }

  function read(): Float32Array<ArrayBuffer> {
    // Aún sin imagen o sin tamaño: `layout` volverá a leerla.
    if (!image || !columns) return new Float32Array(columns * rows);
    // Pasar por un lienzo diminuto y volver a ampliar equivale a desenfocar.
    const small = document.createElement('canvas');
    small.width = BLUR;
    small.height = Math.max(4, Math.round((BLUR * rows) / columns / CELL_ASPECT));
    const ctx = small.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, small.width, small.height);
    return new Float32Array(stretch(sampleBrightness(small, columns, rows, 2)));
  }

  function layout() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    surface?.destroy();
    columns = Math.ceil(width / CELL);
    rows = Math.ceil((height / CELL) * CELL_ASPECT);
    goal = read();
    values = goal.slice();
    surface = createAsciiCanvas(host, columns, () => queueMicrotask(draw), rows);
    const color = readToken('accent');
    surface.setColors(color, color);
    draw();
  }
  let width = 0;
  const observer = new ResizeObserver(() => {
    // La barra del navegador móvil cambia el alto al desplazarse: solo importa el ancho.
    if (host.clientWidth === width) return;
    width = host.clientWidth;
    layout();
  });
  observer.observe(host);

  const quality = currentQuality();
  const stop =
    quality === 'static'
      ? undefined
      : onTick(
          (delta) => {
            time += delta;
            for (let i = 0; i < values.length; i++) {
              values[i] = approach(values[i]!, goal[i]!, 5, delta);
            }
            draw();
          },
          quality === 'full' ? 20 : 10,
        );

  return {
    /** Funde el fondo hacia otra captura. */
    show(next: HTMLImageElement) {
      image = next;
      goal = read();
      if (!stop) {
        values = goal.slice();
        draw();
      }
    },
    destroy() {
      stop?.();
      observer.disconnect();
      surface?.destroy();
    },
  };
}
