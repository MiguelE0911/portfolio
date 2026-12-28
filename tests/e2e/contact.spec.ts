import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ready } from './helpers';

const send = (page: Page) => page.getByRole('button', { name: 'Abrir en mi correo' }).click();
const opened = (page: Page) =>
  page.evaluate(() => (window as unknown as { mail?: string }).mail ?? null);

// Anota el correo que se abriría, sin lanzar ninguna aplicación.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('portfolio:quality', 'light');
    document.addEventListener(
      'click',
      (event) => {
        const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="mailto:"]');
        if (!link) return;
        event.preventDefault();
        Object.assign(window, { mail: link.href });
      },
      true,
    );
  });
});

test('redacta el correo y ofrece alternativas', async ({ page, context, browserName }) => {
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await ready(page, '/');
  await page.locator('#contacto label', { hasText: 'Una vacante' }).click();
  await page.getByLabel('Tu nombre').fill('Ana Pérez');
  await page.getByLabel('Tu mensaje').fill('Buscamos a alguien.\n¿Hablamos mañana & el lunes?');
  await send(page);
  await expect.poll(() => opened(page)).not.toBeNull();
  const { pathname, searchParams } = new URL((await opened(page))!);
  expect(pathname).toBe('09migueldev@gmail.com');
  expect(searchParams.get('subject')).toBe('Vacante: mensaje de Ana Pérez');
  expect(searchParams.get('body')).toContain('¿Hablamos mañana & el lunes?');

  // No puede saberse si se envió: el texto no lo afirma.
  await expect(page.getByText('Solo falta enviarlo')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Abrir en Gmail' })).toHaveAttribute(
    'href',
    /^https:\/\/mail\.google\.com\/mail\/\?view=cm&to=09migueldev%40gmail\.com&su=Vacante/,
  );
  await page.getByRole('button', { name: 'Copiar mensaje' }).click();
  await expect(page.getByRole('button', { name: 'Mensaje copiado' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.replace(/\r/g, '')).toBe(
    'Buscamos a alguien.\n¿Hablamos mañana & el lunes?\n\nAna Pérez',
  );
});

test('señala lo que falta y lleva el foco al primer error', async ({ page }) => {
  await ready(page, '/');
  await send(page);
  const [name, message] = [page.getByLabel('Tu nombre'), page.getByLabel('Tu mensaje')];
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription(/Escribe tu nombre/);
  await expect(message).toHaveAttribute('aria-invalid', 'true');
  expect(await opened(page)).toBeNull();
  await name.fill('Ana');
  await expect(name).not.toHaveAttribute('aria-invalid');
  await send(page);
  await expect(message).toBeFocused();
});

test('un mensaje que no cabe en el enlace no se abre cortado', async ({ page }) => {
  await ready(page, '/');
  await page.getByLabel('Tu nombre').fill('Ana');
  await page.getByLabel('Tu mensaje').fill('ñ'.repeat(1000));
  await expect(page.getByText('Quedan 0 caracteres')).toBeVisible();
  await send(page);
  await expect(page.getByText('muy largo para abrirlo')).toBeVisible();
  expect(await opened(page)).toBeNull();
});

test('el borrador sobrevive a la navegación y al cambio de idioma', async ({ page }) => {
  await ready(page, '/');
  await page.locator('#contacto label', { hasText: 'Otra cosa' }).click();
  await page.getByLabel('Tu nombre').fill('Ana');
  await page.getByLabel('Tu mensaje').fill('A medias');
  await page.getByRole('link', { name: 'Read in English' }).click();
  await expect(page).toHaveURL('/en/');
  await expect(page.getByLabel('Your message')).toHaveValue('A medias');
  await expect(page.getByLabel('Your name')).toHaveValue('Ana');
  await expect(page.getByRole('radio', { name: 'Something else' })).toBeChecked();
});

test('la grabadora se mueve al escribir y sigue a la vista', async ({ page }) => {
  await ready(page, '/');
  const tape = page.locator('[data-visual="ascii-tape"]');
  const message = page.getByLabel('Tu mensaje');
  await message.scrollIntoViewIfNeeded();
  await message.focus();
  await expect(tape).toHaveAttribute('data-state', 'running');
  await expect(tape).toBeInViewport();
  const pixels = () => tape.locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.waitForTimeout(300);
  const still = await pixels();
  await page.waitForTimeout(300);
  expect(await pixels()).toBe(still);
  await message.pressSequentially('Hola, Miguel');
  await expect.poll(pixels).not.toBe(still);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`es accesible con errores y con el mensaje listo (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await ready(page, '/');
    const check = async () => {
      const { violations } = await new AxeBuilder({ page }).include('#contacto').analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual(
        [],
      );
    };
    await send(page);
    await page.waitForTimeout(300);
    await check();
    await page.getByLabel('Tu nombre').fill('Ana');
    await page.getByLabel('Tu mensaje').fill('Hola');
    await send(page);
    await expect(page.getByText('Solo falta enviarlo')).toBeVisible();
    await page.waitForTimeout(300);
    await check();
  });
}

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('quedan el correo y los perfiles, sin un formulario que no funcione', async ({ page }) => {
    await page.goto('/');
    const contact = page.locator('#contacto');
    await expect(contact.locator('form')).toBeHidden();
    await expect(contact.getByRole('link', { name: '09migueldev@gmail.com' })).toBeVisible();
    await expect(contact.getByRole('link', { name: /LinkedIn/ })).toBeVisible();
    await expect(contact.getByRole('link', { name: /GitHub/ })).toBeVisible();
  });
});
