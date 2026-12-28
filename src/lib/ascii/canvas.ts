import { rowsFor, type AsciiFrame } from './engine';

export interface AsciiCanvas {
  draw(frame: AsciiFrame): void;
  setColors(base: string, accent: string, background?: string): void;
  destroy(): void;
}

const FONT = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export function createAsciiCanvas(
  host: HTMLElement,
  columns: number,
  onResize: () => void,
  rows = rowsFor(columns),
): AsciiCanvas {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  host.append(canvas);
  const ctx = canvas.getContext('2d')!;
  let colors = { base: '#888', accent: '#888', background: 'transparent' };
  let font = '';

  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    // El tamaño se ajusta al ancho real del carácter, que varía según la fuente del sistema.
    ctx.font = `600 100px ${FONT}`;
    const charWidth = ctx.measureText('0').width / 100;
    font = `600 ${canvas.width / columns / charWidth}px ${FONT}`;
    onResize();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  return {
    draw(frame) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = font;
      ctx.textBaseline = 'middle';
      const lineHeight = canvas.height / rows;
      if (frame.background) {
        const cellWidth = canvas.width / columns;
        ctx.fillStyle = colors.background;
        frame.background.forEach((cells, row) =>
          cells.forEach((on, column) => {
            // Un píxel de más evita rendijas entre celdas.
            if (on)
              ctx.fillRect(column * cellWidth, row * lineHeight, cellWidth + 1, lineHeight + 1);
          }),
        );
      }
      for (const layer of ['base', 'accent'] as const) {
        ctx.fillStyle = colors[layer];
        frame[layer].forEach((line, row) => {
          if (line.trim()) ctx.fillText(line, 0, (row + 0.5) * lineHeight);
        });
      }
    },
    setColors(base, accent, background = 'transparent') {
      colors = { base, accent, background };
    },
    destroy() {
      observer.disconnect();
      canvas.remove();
    },
  };
}
