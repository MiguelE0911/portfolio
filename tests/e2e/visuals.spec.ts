import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // El modo automático depende del equipo donde corre la prueba.
  await page.addInitScript(() => localStorage.setItem('portfolio:quality', 'light'));
});

const ascii = 'visual-stage[data-visual="ascii-record"]';
const vinyl = 'visual-stage[data-visual="vinyl-3d"]';

test('la pieza ASCII se anima a la vista y se pausa fuera', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator(ascii);
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-state', 'running');
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-state', 'paused');
});

test('Three.js solo se descarga donde hace falta y se libera al salir', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.locator(vinyl)).toHaveCount(0);
  await page.goto('/proyectos/kobra/');
  const stage = page.locator(vinyl);
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-state', 'running', { timeout: 15_000 });
  const canvas = await stage.locator('canvas').elementHandle();
  await page.getByRole('link', { name: 'Todos los proyectos' }).click();
  await expect(page).toHaveURL(/#proyectos$/);
  await expect
    .poll(() =>
      canvas!.evaluate(
        (c) => (c as HTMLCanvasElement).getContext('webgl2')?.isContextLost() ?? true,
      ),
    )
    .toBe(true);
  expect(errors).toEqual([]);
});

test('arrastrar gira el vinilo 3D', async ({ page }) => {
  await page.goto('/proyectos/kobra/');
  const stage = page.locator(vinyl);
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-state', 'running', { timeout: 15_000 });
  await page.waitForTimeout(500);
  const before = await stage.screenshot();
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  expect(before.equals(await stage.screenshot())).toBe(false);
});

test('con movimiento reducido queda la versión estática', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('portfolio:quality', 'auto'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const stage = page.locator(ascii);
  await stage.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(stage).toHaveAttribute('data-state', 'static');
  await expect(stage.locator('canvas')).toHaveCount(0);
});

test('sin WebGL queda la versión estática', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      return type.startsWith('webgl') ? null : original.call(this, type as '2d', ...(rest as []));
    } as typeof original;
  });
  await page.goto('/proyectos/kobra/');
  const stage = page.locator(vinyl);
  await stage.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(stage).toHaveAttribute('data-state', 'static');
  await expect(stage.locator('svg')).toBeVisible();
});
