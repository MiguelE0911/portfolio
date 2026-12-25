import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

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
  const ascii = page.locator('visual-stage');
  await ascii.scrollIntoViewIfNeeded();
  await expect(ascii).toHaveAttribute('data-state', 'running');
  await page.getByRole('link', { name: 'Kobra' }).click();
  await expect(page).toHaveURL('/proyectos/kobra/');
  await page.getByRole('button', { name: 'Activar sonido de vinilo' }).click();
  const vinyl = page.locator('visual-stage');
  await vinyl.scrollIntoViewIfNeeded();
  await expect(vinyl).toHaveAttribute('data-state', 'running', { timeout: 15_000 });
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
