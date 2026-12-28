import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { openProject } from './helpers';

interface HeaderRule {
  headers: { key: string; value: string }[];
}
const [rule] = (JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: HeaderRule[] })
  .headers;
const securityHeaders = Object.fromEntries(rule!.headers.map(({ key, value }) => [key, value]));

test('todo funciona con las cabeceras de producción', async ({ page }) => {
  // El servidor local no lee vercel.json: se añaden aquí sus cabeceras a cada respuesta.
  await page.route('**/*', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), ...securityHeaders } });
  });
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  await page.addInitScript(() => {
    localStorage.setItem('portfolio:quality', 'light');
    localStorage.setItem('portfolio:vinyl', 'green');
  });

  const response = await page.goto('/');
  expect(response!.headers()['content-security-policy']).toContain("default-src 'none'");
  await expect(page.locator('html')).toHaveAttribute('data-vinyl', 'green');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  const ascii = page.locator('[data-visual="ascii-record"]');
  await ascii.scrollIntoViewIfNeeded();
  await expect(ascii).toHaveAttribute('data-state', 'running');
  for (const visual of ['ascii-cassette', 'ascii-tape', 'ascii-star', 'ascii-dust']) {
    const piece = page.locator(`[data-visual="${visual}"]`);
    await piece.scrollIntoViewIfNeeded();
    await expect(piece).toHaveAttribute('data-state', 'running');
  }
  await openProject(page, 'Kobra');
  await expect(page).toHaveURL('/proyectos/kobra/');
  await page.getByRole('button', { name: 'Activar sonido' }).click();
  for (const visual of ['half-record', 'ascii-cover', 'ascii-develop', 'ascii-equalizer']) {
    const piece = page.locator(`[data-visual="${visual}"]`).first();
    await piece.scrollIntoViewIfNeeded();
    await expect(piece).toHaveAttribute('data-state', 'running');
  }
  await page.locator('[data-shot]').first().click();
  await expect(page.locator('[data-backdrop] canvas')).toBeVisible();
  await page.goto('/404.html');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  expect(problems).toEqual([]);

  // La política está activa de verdad: un script no autorizado no se ejecuta.
  const injected = await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    document.body.append(script);
    return 'injected' in window;
  });
  expect(injected).toBe(false);
});
