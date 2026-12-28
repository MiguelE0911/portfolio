import { expect, type Page } from '@playwright/test';

/** Abre un proyecto con el teclado: funciona igual en las tres vistas. */
export async function openProject(page: Page, title: string) {
  const link = page.locator('record-browser').getByRole('link', { name: title });
  await link.focus();
  await link.press('Enter');
}

/** Título del proyecto que está al frente en la caja o el carrusel. */
export const front = (page: Page) => page.locator('[data-selected] .title');

/** Espera a que las islas (`client:idle`) respondan. */
export async function ready(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}
