import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Espera a que las islas (`client:idle`) respondan. */
async function ready(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}
const platter = (page: Page) => page.locator('[data-platter]');
const angle = (page: Page) => platter(page).getAttribute('transform');

test('el disco sigue puesto y girando al navegar', async ({ page }) => {
  await ready(page, '/');
  await page.getByRole('link', { name: 'Kobra' }).click();
  await expect(page).toHaveURL('/proyectos/kobra/');
  const player = page.getByRole('region', { name: 'Tocadiscos' });
  await expect(player.getByRole('link', { name: 'Kobra' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sonando ahora' })).toBeVisible();

  await page.evaluate(() => ((window as unknown as { alive: boolean }).alive = true));
  await page.getByRole('link', { name: 'Todos los proyectos' }).click();
  await expect(page).toHaveURL(/\/#proyectos$/);
  expect(await page.evaluate(() => (window as unknown as { alive?: boolean }).alive)).toBe(true);
  await expect(player.getByRole('link', { name: 'Kobra' })).toBeVisible();
  const before = await angle(page);
  await expect.poll(() => angle(page)).not.toBe(before);

  await player.getByRole('button', { name: 'Detener el disco' }).click();
  const stopped = await angle(page);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(stopped);
  await player.getByRole('button', { name: 'Siguiente disco' }).click();
  await expect(player.getByRole('link', { name: 'Forty Five Jewelry' })).toBeVisible();
  await player.getByRole('button', { name: 'Quitar el disco' }).click();
  await expect(platter(page)).toHaveCount(0);
});

test('el sonido se activa sin errores y no arranca solo', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await ready(page, '/proyectos/sigbc/');
  await page.getByRole('button', { name: 'Poner este disco' }).click();
  await page.getByRole('button', { name: 'Activar sonido de vinilo' }).click();
  await expect(page.getByRole('button', { name: 'Silenciar' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('el tocadiscos cambia de idioma con la página', async ({ page }) => {
  await ready(page, '/proyectos/devmatch/');
  await page.getByRole('button', { name: 'Poner este disco' }).click();
  await page.getByRole('link', { name: 'Read in English' }).click();
  await expect(page).toHaveURL('/en/projects/devmatch/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const player = page.getByRole('region', { name: 'Turntable' });
  await expect(player.getByRole('link', { name: 'DevMatch' })).toHaveAttribute(
    'href',
    '/en/projects/devmatch/',
  );
});

test('el filtro muestra solo los proyectos del lenguaje', async ({ page }) => {
  await ready(page, '/');
  const cards = page.locator('[data-project]:visible');
  await expect(cards).toHaveCount(6);
  await page.getByRole('button', { name: 'Python' }).click();
  await expect(cards).toHaveCount(3);
  await expect(page.getByText('3 proyectos', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Java', exact: true }).click();
  await expect(page.getByText('1 proyecto', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
  await expect(cards).toHaveCount(6);
});

test('el color y el tema se conservan al navegar y al recargar', async ({ page }) => {
  await ready(page, '/');
  await page.getByRole('button', { name: 'Apariencia' }).click();
  await page.locator('label', { hasText: 'Verde' }).click();
  await page.locator('label', { hasText: 'Claro' }).click();
  const html = page.locator('html');
  const expectTheme = async () => {
    await expect(html).toHaveAttribute('data-vinyl', 'green');
    await expect(html).toHaveAttribute('data-mode', 'light');
  };
  await expectTheme();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Apariencia' })).toBeFocused();
  await page.getByRole('link', { name: 'CoreSync' }).click();
  await expect(page).toHaveURL('/proyectos/coresync/');
  await expectTheme();
  await page.reload();
  await expectTheme();
});

test('los enlaces externos abren otra pestaña y conservan el portafolio', async ({
  page,
  context,
  baseURL,
}) => {
  // Solo se simulan los sitios ajenos: así la prueba también sirve contra producción.
  const { origin } = new URL(baseURL!);
  await context.route(
    (url) => url.origin !== origin,
    (route) => route.fulfill({ body: 'externo' }),
  );
  for (const path of ['/', '/en/', '/proyectos/duinovisor/', '/en/projects/duinovisor/']) {
    await ready(page, path);
    const external = page.locator('a[href^="http"]');
    expect(await external.count()).toBeGreaterThan(0);
    for (const link of await external.all()) await expect(link).toHaveAttribute('target', '_blank');
  }
  await ready(page, '/proyectos/kobra/');
  const popup = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Ver el código' }).click();
  expect((await popup).url()).toBe('https://github.com/MiguelE0911/kobra');
  await expect(page).toHaveURL('/proyectos/kobra/');
});

test('sin JavaScript se lee todo y no aparecen controles inertes', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('[data-project]')).toHaveCount(6);
  await expect(page.locator('[data-stage-fallback] pre').first()).toBeVisible();
  await expect(page.getByRole('button')).toHaveCount(0);
  await page.getByRole('link', { name: 'Kobra' }).click();
  await expect(page.getByRole('heading', { name: /Cara B/ })).toBeVisible();
  await context.close();
});

for (const path of [
  '/',
  '/en/',
  '/proyectos/forty-five-jewelry/',
  '/en/projects/duinovisor/',
  '/404.html',
]) {
  test(`${path} cabe en 320 px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${path} es accesible en ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await ready(page, path);
      const put = page.getByRole('button', { name: /Poner este disco|Play this record/ });
      if (await put.count()) await put.click();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual(
        [],
      );
    });
  }
}
