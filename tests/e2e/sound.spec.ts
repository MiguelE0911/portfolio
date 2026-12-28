import { expect, test, type Page } from '@playwright/test';
import { openProject, ready } from './helpers';

interface Spy {
  contexts: number;
  tracks: number[];
}

// Anota los contextos creados y la duración de cada melodía que empieza. El crepitar dura 5 s.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('portfolio:quality', 'light');
    const spy = { contexts: 0, tracks: [] as number[] };
    Object.assign(window, { spy });
    const Original = window.AudioContext;
    window.AudioContext = class extends Original {
      constructor(options?: AudioContextOptions) {
        super(options);
        spy.contexts++;
      }
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...args) {
      if (this.context instanceof Original && (this.buffer?.duration ?? 0) > 40) {
        spy.tracks.push(Math.round(this.buffer!.duration * 10) / 10);
      }
      start.apply(this, args);
    };
  });
});

const spy = (page: Page) => page.evaluate(() => (window as unknown as { spy: Spy }).spy);
const tracks = async (page: Page) => (await spy(page)).tracks;
const wait = { timeout: 25_000 };

test('"Escuchar este disco" empieza la melodía y cambiar de disco la cambia', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await ready(page, '/proyectos/coresync/');
  await page.getByRole('button', { name: 'Escuchar este disco' }).click();
  await expect(page.getByRole('button', { name: 'Silenciar' })).toBeVisible();
  await expect.poll(() => tracks(page), wait).toEqual([45.7]);
  // Pausar y seguir no la genera de nuevo.
  await page.getByRole('button', { name: 'Detener el disco' }).click();
  await page.getByRole('button', { name: 'Girar el disco' }).click();
  await page.getByRole('button', { name: 'Siguiente disco' }).click();
  await expect.poll(() => tracks(page), wait).toEqual([45.7, 53.3]);
  expect(errors).toEqual([]);
});

test('abrir un proyecto desde la caja no enciende el sonido', async ({ page }) => {
  await ready(page, '/');
  await openProject(page, 'Kobra');
  await expect(page).toHaveURL('/proyectos/kobra/');
  await expect(page.getByRole('button', { name: 'Activar sonido' })).toBeVisible();
  await page.waitForTimeout(500);
  expect(await spy(page)).toEqual({ contexts: 0, tracks: [] });
});

test('un proyecto abierto desde la caja se puede escuchar con el botón', async ({ page }) => {
  test.slow();
  await ready(page, '/');
  await openProject(page, 'CoreSync');
  await expect(page).toHaveURL('/proyectos/coresync/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Escuchar este disco' }).click();
  await expect(page.getByRole('button', { name: 'Sonando ahora' })).toBeVisible();
  await expect.poll(() => tracks(page), wait).toEqual([45.7]);
});

test('el botón dice que suena solo cuando suena', async ({ page }) => {
  await ready(page, '/proyectos/kobra/');
  const listen = page.getByRole('button', { name: 'Escuchar este disco' });
  const audible = page.getByRole('button', { name: 'Sonando ahora' });
  await listen.click();
  await expect(audible).toBeVisible();
  await page.getByRole('button', { name: 'Silenciar' }).click();
  await expect(listen).toBeVisible();
  // El disco sigue girando; pedir escucharlo devuelve el sonido.
  await expect(page.getByRole('button', { name: 'Detener el disco' })).toBeVisible();
  await listen.click();
  await expect(audible).toBeVisible();
  await audible.click();
  await expect(listen).toBeVisible();
  await expect(page.getByRole('button', { name: 'Girar el disco' })).toBeVisible();
});

test('al volver al sitio no suena nada hasta pedirlo', async ({ page }) => {
  await ready(page, '/proyectos/kobra/');
  await page.getByRole('button', { name: 'Escuchar este disco' }).click();
  await page.reload();
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Escuchar este disco' })).toBeVisible();
  expect((await spy(page)).contexts).toBe(0);
});

test('el volumen se ajusta con el teclado y se recuerda', async ({ page, isMobile }) => {
  test.skip(isMobile, 'En el teléfono el volumen lo lleva el sistema');
  await ready(page, '/proyectos/kobra/');
  await page.getByRole('button', { name: 'Escuchar este disco' }).click();
  const slider = page.getByRole('slider', { name: 'Volumen' });
  await slider.focus();
  await slider.press('ArrowLeft');
  await slider.press('ArrowLeft');
  await expect(slider).toHaveValue('0.5');
  await page.reload();
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Escuchar este disco' }).click();
  await expect(slider).toHaveValue('0.5');
});

test('el ecualizador sigue el sonido real', async ({ page }) => {
  test.slow();
  await page.addInitScript(() => {
    const read = AnalyserNode.prototype.getByteFrequencyData;
    AnalyserNode.prototype.getByteFrequencyData = function (this: AnalyserNode, array) {
      read.call(this, array);
      const peak = Math.max(...array);
      Object.assign(window, {
        peak: Math.max((window as unknown as { peak?: number }).peak ?? 0, peak),
      });
    };
  });
  await ready(page, '/proyectos/devmatch/');
  await page.getByRole('button', { name: 'Escuchar este disco' }).click();
  await page.locator('[data-visual="ascii-equalizer"]').scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { peak?: number }).peak ?? 0), wait)
    .toBeGreaterThan(60);
});
