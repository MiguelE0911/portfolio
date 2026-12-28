/** Reduce una imagen a una cuadrícula de brillo, de 0 a 1. `samples` por lado de cada celda. */
export function sampleBrightness(
  image: CanvasImageSource,
  columns: number,
  rows: number,
  samples = 4,
): Float32Array {
  const [width, height] = [columns * samples, rows * samples];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);

  const brightness = new Float32Array(columns * rows);
  for (let i = 0; i < width * height; i++) {
    const at = i * 4;
    const light = (data[at]! * 0.3 + data[at + 1]! * 0.59 + data[at + 2]! * 0.11) / 255;
    const column = Math.floor((i % width) / samples);
    const row = Math.floor(i / width / samples);
    brightness[row * columns + column]! += light / samples ** 2;
  }
  return brightness;
}

/** Estira el contraste para que use toda la escala: las interfaces suelen ser casi planas. */
export function stretch(values: Float32Array): Float32Array {
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const range = high - low || 1;
  return values.map((value) => (value - low) / range);
}
