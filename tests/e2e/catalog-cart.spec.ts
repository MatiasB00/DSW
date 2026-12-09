import { expect, test } from '@playwright/test';

test('navega al catálogo, abre el detalle de un producto y lo gestiona en el carrito', async ({ page }) => {
  await page.goto('/productos');

  const firstCard = page.locator('.catalog-card').first();
  await expect(firstCard).toBeVisible({ timeout: 20000 });

  const productName = (await firstCard.locator('.catalog-card-title').innerText()).trim();

  await firstCard.getByRole('button', { name: 'Ver detalles' }).click();
  await expect(page.locator('.modal-title')).toHaveText(productName);

  await page.getByRole('button', { name: 'Agregar al Carrito' }).click();
  await expect(page.getByRole('button', { name: '¡Agregado!' })).toBeVisible();

  await page.getByRole('button', { name: 'Seguir Explorando' }).click();
  await page.locator('a[href="/carrito"]').click();

  await expect(page).toHaveURL(/\/carrito$/);
  await expect(page.locator('.cart-item-name')).toContainText(productName);
  await expect(page.locator('.qty-value')).toHaveText('1');

  await page.getByRole('button', { name: 'Aumentar cantidad' }).click();
  await expect(page.locator('.qty-value')).toHaveText('2');
  await expect(page.getByRole('button', { name: 'Confirmar Pedido' })).toBeVisible();
});
