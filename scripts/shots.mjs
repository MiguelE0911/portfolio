// Capturas para revisión visual. Uso: npm run shots (requiere un build).
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { preview } from 'astro';

const out = 'test-results/shots';
mkdirSync(out, { recursive: true });
const server = await preview({ server: { port: 4331 }, logLevel: 'error' });
const browser = await chromium.launch();

async function shot(name, path, width, { colorScheme = 'dark', disc = false, full = true } = {}) {
  const page = await browser.newPage({
    viewport: { width, height: width < 700 ? 780 : 900 },
    colorScheme,
  });
  await page.goto(`http://localhost:4331${path}`);
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
  if (disc) await page.getByRole('button', { name: /Poner este disco/ }).click();
  await page.evaluate(() =>
    document.querySelector('visual-stage')?.scrollIntoView({ block: 'center' }),
  );
  await page.waitForTimeout(1200);
  if (full) await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  await page.close();
}

try {
  await Promise.all([
    shot('home-360', '/', 360),
    shot('home-768', '/', 768, { colorScheme: 'light' }),
    shot('home-1440', '/', 1440),
    shot('project-360', '/proyectos/duinovisor/', 360, { disc: true, colorScheme: 'light' }),
    shot('project-1440', '/proyectos/kobra/', 1440, { disc: true }),
    shot('vinyl-360', '/proyectos/kobra/', 360, { disc: true, full: false }),
  ]);
} finally {
  await browser.close();
  await server.stop();
}
