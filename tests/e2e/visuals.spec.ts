import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // El modo automático depende del equipo donde corre la prueba.
  await page.addInitScript(() => localStorage.setItem('portfolio:quality', 'light'));
});

const ascii = 'visual-stage[data-visual="ascii-record"]';
const half = 'visual-stage[data-visual="half-record"]';

test('la pieza ASCII se anima a la vista y se pausa fuera', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator(ascii);
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-state', 'running');
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-state', 'paused');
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

test('el medio disco gira y se raya al arrastrarlo', async ({ page }) => {
  await page.goto('/proyectos/kobra/');
  const stage = page.locator(half);
  await expect(stage).toHaveAttribute('data-state', 'running');
  const angle = () =>
    stage
      .locator('[data-spin]')
      .evaluate((e: SVGElement) => Number(/-?[\d.]+/.exec(e.style.transform)?.[0] ?? 0));
  const first = await angle();
  await expect.poll(angle).toBeGreaterThan(first);

  // Espera a que el disco termine de salir de la funda.
  await page.waitForTimeout(1400);
  const box = (await stage.boundingBox())!;
  const [cx, cy, r] = [box.x + box.width / 2, box.y + box.height / 2, box.width * 0.35];
  const at = (turn: number) => [cx + Math.cos(turn) * r, cy + Math.sin(turn) * r] as const;
  await page.mouse.move(...at(0.9));
  await page.mouse.down();
  await page.waitForTimeout(100);
  const held = await angle();
  for (let turn = 0.9; turn > -0.9; turn -= 0.2) await page.mouse.move(...at(turn));
  // Hacia atrás: el ángulo baja aunque el disco avance por sí solo.
  await expect.poll(angle).toBeLessThan(held - 1);
  await page.mouse.up();
});

test('pausar el tocadiscos detiene también el medio disco', async ({ page }) => {
  await page.goto('/proyectos/kobra/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator(half)).toHaveAttribute('data-state', 'running');
  await page.getByRole('button', { name: 'Escuchar este disco' }).click();
  await page.getByRole('button', { name: 'Detener el disco' }).click();
  await page.waitForTimeout(3500);
  const transform = () =>
    page.locator('[data-spin]').evaluate((e: SVGElement) => e.style.transform);
  const stopped = await transform();
  await page.waitForTimeout(300);
  expect(await transform()).toBe(stopped);
});

test('la portada se vuelve ASCII al abrir el proyecto', async ({ page }) => {
  await page.goto('/proyectos/coresync/');
  const canvas = page.locator('[data-visual="ascii-cover"] canvas');
  const painted = () =>
    canvas.evaluate((c: HTMLCanvasElement) => {
      const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
      return data.some((value, i) => i % 4 === 3 && value > 0);
    });
  await expect.poll(painted).toBe(true);
});

test('la opción "Sin" detiene las piezas y las entradas', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('portfolio:quality', 'static'));
  await page.goto('/proyectos/kobra/');
  await page.waitForTimeout(400);
  await expect(page.locator(half)).toHaveAttribute('data-state', 'static');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

const pixels = (page: Page, visual: string) =>
  page
    .locator(`[data-visual="${visual}"] canvas`)
    .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

test('arrastrar gira el casete', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('[data-visual="ascii-cassette"]');
  await stage.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(stage).toHaveAttribute('data-state', 'running');
  const box = (await stage.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.5, y);
  await page.mouse.down();
  await page.waitForTimeout(300);
  // Sujeto, el giro se detiene; solo los carretes siguen.
  const held = await pixels(page, 'ascii-cassette');
  await page.mouse.move(box.x + box.width * 0.9, y, { steps: 5 });
  await expect.poll(() => pixels(page, 'ascii-cassette')).not.toBe(held);
  await page.mouse.up();
});

for (const path of ['/', '/404.html']) {
  test(`la estrella se dispersa y vuelve a formarse en ${path}`, async ({ page }) => {
    await page.goto(path);
    const stage = page.locator('[data-visual="ascii-star"]');
    await stage.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(stage).toHaveAttribute('data-state', 'running');
    await page.waitForTimeout(400);
    const whole = await pixels(page, 'ascii-star');
    const box = (await stage.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect.poll(() => pixels(page, 'ascii-star')).not.toBe(whole);
    await page.mouse.move(box.x + box.width / 2, box.y - 30);
    await expect.poll(() => pixels(page, 'ascii-star'), { timeout: 10_000 }).toBe(whole);
  });
}

test('el brazo baja al poner el disco, avanza al leer y vuelve al pausar', async ({ page }) => {
  await page.goto('/proyectos/kobra/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator(half)).toHaveAttribute('data-state', 'running');
  const arm = page.locator('[data-arm]');
  const angle = () =>
    arm.evaluate((e: SVGElement) => Number(/rotate\(([-\d.]+)/.exec(e.style.transform)![1]));
  await expect(arm).toHaveAttribute('data-arm', 'rest');
  await page.getByRole('button', { name: 'Escuchar este disco' }).click();
  await expect(arm).toHaveAttribute('data-arm', 'down');
  const start = await angle();
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect.poll(angle).toBeGreaterThan(start + 10);
  await page.getByRole('button', { name: 'Detener el disco' }).click();
  await expect(arm).toHaveAttribute('data-arm', 'rest');
});

test('cada característica ilumina su banda y viceversa', async ({ page }) => {
  await page.goto('/proyectos/kobra/');
  const stage = page.locator(half);
  await expect(stage).toHaveAttribute('data-state', 'running');
  await page.waitForTimeout(1400);
  const box = (await stage.boundingBox())!;
  // Justo dentro del borde derecho está la banda exterior.
  await page.mouse.move(box.x + box.width * 0.955, box.y + box.height / 2);
  await expect(page.locator('[data-track]').first()).toHaveAttribute('data-on');
  await page.locator('[data-track]').nth(2).hover();
  await expect(page.locator('[data-band]').nth(2)).toHaveAttribute('data-on');
  await expect(page.locator('[data-band][data-on]')).toHaveCount(1);
});
