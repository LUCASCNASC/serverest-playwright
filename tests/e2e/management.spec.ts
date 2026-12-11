import { expect, test } from '../../src/fixtures/test-records.js';
import { environment } from '../../src/config/env.js';
import { LoginPage } from '../../src/pages/login.page.js';
import { UsersListPage } from '../../src/pages/users-list.page.js';
import { ProductsListPage } from '../../src/pages/products-list.page.js';
import type { Page } from '@playwright/test';

async function login(page: Page, email: string, password: string): Promise<void> {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(email, password);
  await expect(page).toHaveURL(/\/home(?:$|[?#])/);
}

test.describe('Administrator management', () => {
  test.use({ userRole: 'admin' });

  test('deletes the selected test user', async ({ page, request, user, shopper }) => {
    await login(page, user.email, user.password);
    await page.goto('/admin/listarusuarios');
    await new UsersListPage(page).expectUserListed(shopper.data);
    const row = page.getByRole('row').filter({
      has: page.getByRole('cell', { name: shopper.data.email, exact: true }),
    });
    const [response] = await Promise.all([
      page.waitForResponse((result) =>
        result.request().method() === 'DELETE' &&
        result.url() === new URL(`/usuarios/${shopper.id}`, environment.apiBaseUrl).href,
      ),
      row.getByRole('button', { name: 'Excluir', exact: true }).click(),
    ]);
    expect(response.ok()).toBe(true);
    await expect(row).toHaveCount(0);
    const result = await request.get(`${environment.apiBaseUrl}/usuarios`, {
      params: { email: shopper.data.email },
    });
    expect(result.ok()).toBe(true);
    expect((await result.json()).quantidade).toBe(0);
  });

  test('deletes the selected test product', async ({ page, request, user, product }) => {
    await login(page, user.email, user.password);
    await page.goto('/admin/listarprodutos');
    await new ProductsListPage(page).expectProductListed(product.data);
    const row = page.getByRole('row').filter({
      has: page.getByRole('cell', { name: product.data.nome, exact: true }),
    });
    const [response] = await Promise.all([
      page.waitForResponse((result) =>
        result.request().method() === 'DELETE' &&
        result.url() === new URL(`/produtos/${product.id}`, environment.apiBaseUrl).href,
      ),
      row.getByRole('button', { name: 'Excluir', exact: true }).click(),
    ]);
    expect(response.ok()).toBe(true);
    await expect(row).toHaveCount(0);
    const result = await request.get(`${environment.apiBaseUrl}/produtos`, {
      params: { nome: product.data.nome },
    });
    expect(result.ok()).toBe(true);
    expect((await result.json()).quantidade).toBe(0);
  });
});
