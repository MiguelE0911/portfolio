// Capturas para revisión visual. Uso: npm run shots (requiere un build).
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { preview } from 'astro';

const out = 'test-results/shots';
mkdirSync(out, { recursive: true });
const server = await preview({ server: { port: 4331 }, logLevel: 'error' });
const browser = await chromium.launch();

/** `focus`: elemento que se captura en pantalla. Sin él, la página completa. */
async function shot(name, path, width, options = {}) {
  const { colorScheme = 'dark', view = 'crate', disc = false, focus, act, wait = 400 } = options;
  const page = await browser.newPage({
    viewport: { width, height: width < 700 ? 780 : 900 },
    colorScheme,
  });
  await page.addInitScript((value) => {
    localStorage.setItem('portfolio:quality', 'full');
    localStorage.setItem('portfolio:view', value);
  }, view);
  await page.goto(`http://localhost:4331${path}`);
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
  if (disc) await page.getByRole('button', { name: /Poner este disco/ }).click();
  if (focus) {
    await page
      .locator(focus)
      .first()
      .evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(600);
  }
  await act?.(page);
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: !focus });
  await page.close();
}

const next = (page) => page.locator('[data-step="1"]').click();
const browserView = 'record-browser';

try {
  await Promise.all([
    shot('home-360', '/', 360),
    shot('home-768', '/', 768, { colorScheme: 'light' }),
    shot('home-1440', '/', 1440),
    shot('crate-1440', '/', 1440, { focus: browserView, act: next, wait: 1200 }),
    shot('crate-moving-1440', '/', 1440, { focus: browserView, act: next, wait: 90 }),
    shot('crate-light-360', '/', 360, { focus: browserView, colorScheme: 'light' }),
    shot('carousel-1440', '/', 1440, { focus: browserView, view: 'carousel' }),
    shot('carousel-360', '/', 360, { focus: browserView, view: 'carousel' }),
    shot('grid-1440', '/', 1440, { focus: browserView, view: 'grid', colorScheme: 'light' }),
    shot('about-1440', '/', 1440, { focus: '[data-visual="ascii-walkman"]' }),
    shot('project-360', '/proyectos/duinovisor/', 360, { colorScheme: 'light', wait: 2500 }),
    shot('project-1440', '/proyectos/kobra/', 1440, { disc: true, wait: 2500 }),
    shot('equalizer-1440', '/proyectos/kobra/', 1440, { disc: true, focus: 'footer', wait: 1500 }),
    shot('project-top-360', '/proyectos/forty-five-jewelry/', 360, {
      focus: '[data-record]',
      wait: 2500,
    }),
  ]);
} finally {
  await browser.close();
  await server.stop();
}
