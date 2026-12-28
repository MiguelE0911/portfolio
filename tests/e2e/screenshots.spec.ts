import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ready } from './helpers';

const shots = (page: Page) => page.locator('[data-shot]');
const viewer = (page: Page) => page.getByRole('dialog', { name: 'Visor de capturas' });
const picture = (page: Page) => viewer(page).locator('[data-full]');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('portfolio:quality', 'light'));
});

test('ampliar, recorrer y cerrar devuelve a la última captura vista', async ({ page }) => {
  await ready(page, '/proyectos/kobra/');
  await expect(shots(page)).toHaveCount(4);
  await shots(page).first().click();
  await expect(viewer(page)).toBeVisible();
  await expect(viewer(page).getByText('Panel principal')).toBeVisible();
  await expect(viewer(page).locator('[data-backdrop] canvas')).toBeVisible();
  // La miniatura cede su sitio a la imagen grande cuando termina de cargar.
  const large = await shots(page)
    .first()
    .evaluate((a: HTMLAnchorElement) => a.href);
  await expect(picture(page)).toHaveJSProperty('src', large);

  await page.keyboard.press('ArrowRight');
  await expect(viewer(page).getByText('Lista de registros')).toBeVisible();
  await viewer(page).getByRole('button', { name: 'Captura anterior' }).click();
  await viewer(page).getByRole('button', { name: 'Captura anterior' }).click();
  await expect(viewer(page).getByText('4 / 4')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(viewer(page)).toBeHidden();
  await expect(shots(page).nth(3)).toBeFocused();
  // Las miniaturas siguen intactas.
  await expect(shots(page).locator('img')).toHaveCount(4);
});

test('el zoom agranda la imagen y Escape lo quita antes de cerrar', async ({ page }) => {
  await ready(page, '/proyectos/kobra/');
  await shots(page).nth(1).click();
  await expect(viewer(page)).toBeVisible();
  await page.waitForTimeout(600);
  const width = async () => (await picture(page).boundingBox())!.width;
  const fitted = await width();
  await picture(page).click();
  await expect.poll(width).toBeGreaterThan(fitted * 1.4);
  await page.keyboard.press('Escape');
  await expect.poll(width).toBeCloseTo(fitted, 0);
  await expect(viewer(page)).toBeVisible();
  await viewer(page).getByRole('button', { name: 'Cerrar el visor' }).click();
  await expect(viewer(page)).toBeHidden();
});

test('en táctil se pasa deslizando', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Solo táctil');
  await ready(page, '/proyectos/kobra/');
  await shots(page).first().click();
  await expect(viewer(page)).toBeVisible();
  await page.waitForTimeout(600);
  const touch = await page.context().newCDPSession(page);
  const at = (x: number) => [{ x, y: 400 }];
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(320) });
  for (const x of [260, 200, 140]) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(x) });
  }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(viewer(page).getByText('2 / 4')).toBeVisible();
});

test('la captura se revela desde ASCII y queda limpia', async ({ page }) => {
  await page.goto('/proyectos/kobra/');
  const stage = page.locator('[data-visual="ascii-develop"]').first();
  await stage.scrollIntoViewIfNeeded();
  const covered = () =>
    stage.locator('canvas').evaluate((c: HTMLCanvasElement) => {
      const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
      return data.some((value, i) => i % 4 === 3 && value > 0);
    });
  await expect.poll(covered).toBe(true);
  await expect.poll(covered).toBe(false);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`el visor es accesible (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await ready(page, '/en/projects/kobra/');
    await shots(page).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.waitForTimeout(700);
    const { violations } = await new AxeBuilder({ page }).include('dialog').analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
  });
}

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('cada captura enlaza a la imagen grande', async ({ page }) => {
    await page.goto('/proyectos/kobra/');
    await expect(shots(page).first().locator('img')).toBeVisible();
    await shots(page).first().click();
    await expect(page).toHaveURL(/\.webp$/);
  });
});
