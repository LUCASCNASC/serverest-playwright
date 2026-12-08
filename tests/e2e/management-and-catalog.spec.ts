import { expect, test as base } from '../../src/fixtures/test.js';
import { environment } from '../../src/config/env.js';
import { createProductData, type ProductData } from '../../src/data/product.factory.js';
import { createUserData, type UserData } from '../../src/data/user.factory.js';
import { LoginPage } from '../../src/pages/login.page.js';
import { UsersListPage } from '../../src/pages/users-list.page.js';
import { ProductsListPage } from '../../src/pages/products-list.page.js';
import type { Page } from '@playwright/test';

type CreatedProduct = { data: ProductData; id: string };
type CreatedUser = { data: UserData; id: string };

const test = base.extend<{ product: CreatedProduct; shopper: CreatedUser }>({
  product: async ({ request, user, trackProduct }, use) => {
    const data = trackProduct(createProductData());
    const login = await request.post(`${environment.apiBaseUrl}/login`, {
      data: { email: user.email, password: user.password },
    });
    expect(login.ok(), `Product setup login failed: ${login.status()}`).toBe(true);
    const { authorization }: { authorization?: unknown } = await login.json();
    if (typeof authorization !== 'string' || !authorization) {
      throw new Error('Product setup login returned no authorization token');
    }

    const response = await request.post(`${environment.apiBaseUrl}/produtos`, {
      data,
      headers: { Authorization: authorization },
    });
    expect(response.status(), `Product setup failed: ${await response.text()}`).toBe(201);
    const { _id }: { _id?: unknown } = await response.json();
    if (typeof _id !== 'string' || !_id) {
      throw new Error('Product setup returned no product ID');
    }
    await use({ data, id: _id });
  },

  shopper: async ({ request, trackUser }, use) => {
    const data = trackUser(createUserData('normal'));
    const response = await request.post(`${environment.apiBaseUrl}/usuarios`, { data });
    expect(response.status(), `User setup failed: ${await response.text()}`).toBe(201);
    const { _id }: { _id?: unknown } = await response.json();
    if (typeof _id !== 'string' || !_id) {
      throw new Error('User setup returned no user ID');
    }
    await use({ data, id: _id });
  },
});

async function login(page: Page, user: UserData): Promise<void> {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(user.email, user.password);
  await expect(page).toHaveURL(/\/home(?:$|[?#])/);
}

async function openOwnProduct(page: Page, product: ProductData): Promise<void> {
  await page.getByTestId('pesquisar').fill(product.nome);
  await page.getByTestId('botaoPesquisar').click();
  const name = page.getByText(product.nome, { exact: true });
  await expect(name).toBeVisible();
  await name.locator('xpath=..').getByRole('link', { name: 'Detalhes' }).click();
  await expect(page.getByRole('heading', { name: product.nome, exact: true })).toBeVisible();
}

test.describe('Administrator management', () => {
  test.use({ userRole: 'admin' });

  test('deletes the selected test user', async ({ page, request, user, shopper }) => {
    await login(page, user);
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
    await login(page, user);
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

for (const role of ['normal', 'admin'] as const) {
  test.describe(`Session for ${role}`, () => {
    test.use({ userRole: role });

    test('keeps the session after refreshing home', async ({ page, user }) => {
      await login(page, user);
      await page.reload();
      await expect(page).toHaveURL(/\/home(?:$|[?#])/);
      await expect(page.getByTestId('logout')).toBeVisible();
    });

    test('logs out and cannot reopen a protected page', async ({ page, user }) => {
      await login(page, user);
      await page.getByTestId('logout').click();
      await expect(page).toHaveURL(/\/login(?:$|[?#])/);
      await page.goto('/admin/listarprodutos');
      await expect(page).toHaveURL(/\/login(?:$|[?#])/);
      await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    });
  });
}

test('redirects an unauthenticated product list visit to login', async ({ page }) => {
  await page.goto('/admin/listarprodutos');
  await expect(page).toHaveURL(/\/login(?:$|[?#])/);
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
});

test.describe('Product discovery and shopping list', () => {
  test.use({ userRole: 'admin' });

  test('searches for a test product and displays its details', async ({ page, shopper, product }) => {
    await login(page, shopper.data);
    await openOwnProduct(page, product.data);
    await expect(page.getByText(`R$: ${product.data.preco}`, { exact: true })).toBeVisible();
    await expect(page.getByText(`Quantidade: ${product.data.quantidade}`, { exact: true })).toBeVisible();
    await expect(page.getByText(`Descrição: ${product.data.descricao}`, { exact: true })).toBeVisible();
  });

  test('adds a test product to the shopping list and clears it', async ({ page, shopper, product }) => {
    await login(page, shopper.data);
    await openOwnProduct(page, product.data);
    await page.getByRole('button', { name: 'Adicionar a lista' }).click();
    await expect(page).toHaveURL(/\/minhaListaDeProdutos(?:$|[?#])/);
    await expect(page.getByText(`Produto:${product.data.nome}`, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Limpar Lista' }).click();
    await expect(page.getByText('Seu carrinho está vazio')).toBeVisible();
    await expect(page.getByText(`Produto:${product.data.nome}`, { exact: true })).toHaveCount(0);
  });
});
