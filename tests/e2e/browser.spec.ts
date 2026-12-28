import { expect, test, type Page } from '@playwright/test';
import { front, ready } from './helpers';

const html = (page: Page) => page.locator('html');
const sleeve = (page: Page, slug: string) => page.locator(`[data-project="${slug}"] .sleeve`);
const chooseView = (page: Page, name: string) =>
  page.locator('fieldset label', { hasText: name }).click();

/** Espera a que los discos dejen de moverse: pasar por el centro no basta. */
async function settled(page: Page) {
  const styles = () =>
    page.locator('[data-project]').evaluateAll((all) => all.map((e) => e.getAttribute('style')));
  let previous: unknown;
  await expect(async () => {
    const [before, now] = [previous, (previous = await styles())];
    expect(now).toEqual(before);
  }).toPass({ intervals: [150] });
}

for (const view of ['Caja', 'Carrusel']) {
  test(`${view}: botones, teclado y clic`, async ({ page }) => {
    await ready(page, '/');
    await chooseView(page, view);
    await expect(front(page)).toHaveText('DevMatch');
    await page.getByRole('button', { name: 'Siguiente proyecto' }).click();
    await expect(front(page)).toHaveText('CoreSync');
    await expect(page.getByText('CoreSync, 2 de 6')).toBeAttached();
    await page.keyboard.press('ArrowRight');
    await expect(front(page)).toHaveText('DuinoVisor');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    // Desde el primero, el anterior es el último.
    await page.keyboard.press('ArrowLeft');
    await expect(front(page)).toHaveText('SIGBC');
    await page.keyboard.press('ArrowRight');
    await settled(page);

    // El de atrás viene al frente sin abrirse; el del frente se abre.
    await sleeve(page, 'devmatch').evaluate((e) =>
      e.scrollIntoView({ block: 'center', behavior: 'instant' }),
    );
    const behind = (await sleeve(page, 'coresync').boundingBox())!;
    if (view === 'Caja') await page.mouse.click(behind.x + behind.width / 2, behind.y + 4);
    else {
      const edge = Math.min(behind.x + behind.width, page.viewportSize()!.width);
      await page.mouse.click(edge - 12, behind.y + behind.height / 2);
    }
    await expect(front(page)).toHaveText('CoreSync');
    await expect(page).toHaveURL(/\/(#.*)?$/);
    await settled(page);
    await sleeve(page, 'coresync').click({ position: { x: 60, y: 60 } });
    await expect(page).toHaveURL('/proyectos/coresync/');
  });

  test(`${view}: arrastrar pasa el disco sin abrirlo`, async ({ page }) => {
    await ready(page, '/');
    await chooseView(page, view);
    const cover = sleeve(page, 'devmatch');
    await cover.scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    const box = (await cover.boundingBox())!;
    const [x, y] = [box.x + box.width * 0.7, box.y + box.height * 0.4];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - box.width * 0.55, y, { steps: 8 });
    await page.waitForTimeout(120);
    await page.mouse.up();
    await expect(front(page)).toHaveText('CoreSync');
    await expect(page).toHaveURL('/');
  });
}

test('en la caja, el tabulador trae cada disco al frente', async ({ page }) => {
  await ready(page, '/');
  await page.locator('[data-project="devmatch"] [data-title-link]').focus();
  await page.keyboard.press('Tab');
  await expect(front(page)).toHaveText('CoreSync');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/proyectos/coresync/');
});

test('la vista se conserva al navegar y recargar, y se vuelve al mismo disco', async ({ page }) => {
  await ready(page, '/');
  await expect(html(page)).toHaveAttribute('data-view', 'crate');
  await chooseView(page, 'Carrusel');
  await expect(html(page)).toHaveAttribute('data-view', 'carousel');
  await page.goto('/proyectos/kobra/');
  await page.getByRole('link', { name: 'Todos los proyectos' }).click();
  await expect(page).toHaveURL(/#proyectos$/);
  await expect(html(page)).toHaveAttribute('data-view', 'carousel');
  await expect(front(page)).toHaveText('Kobra');
  await page.reload();
  await expect(html(page)).toHaveAttribute('data-view', 'carousel');
});

test('el filtro reordena la caja', async ({ page }) => {
  await ready(page, '/');
  await page.getByRole('button', { name: 'Java', exact: true }).click();
  await expect(front(page)).toHaveText('SIGBC');
  await expect(page.locator('[data-counter]')).toHaveText('1 / 1');
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
  await expect(page.locator('[data-counter]')).toHaveText(/\/ 6$/);
});

test('ninguna vista provoca scroll horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await ready(page, '/');
  for (const view of ['Caja', 'Carrusel', 'Cuadrícula']) {
    await chooseView(page, view);
    // También con discos ya pasados, que en la caja crecen al caer.
    if (view !== 'Cuadrícula') {
      await page.getByRole('button', { name: 'Siguiente proyecto' }).click();
    }
    await page.waitForTimeout(600);
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(extra, view).toBe(0);
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('queda la cuadrícula con todos los proyectos', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.info')).toHaveCount(6);
    for (const info of await page.locator('.info').all()) await expect(info).toBeVisible();
    await expect(page.locator('.controls')).toBeHidden();
    await page.getByRole('link', { name: 'Kobra' }).click();
    await expect(page).toHaveURL('/proyectos/kobra/');
  });
});
