import { expect, test } from '../../src/fixtures/test-records.js';
import { LoginPage } from '../../src/pages/login.page.js';
import type { UserData } from '../../src/data/user.factory.js';
import type { Page } from '@playwright/test';

async function login(page: Page, user: UserData): Promise<void> {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(user.email, user.password);
  await expect(page).toHaveURL(/\/home(?:$|[?#])/);
}

async function openOwnProduct(page: Page, productName: string): Promise<void> {
  await page.getByTestId('pesquisar').fill(productName);
  await page.getByTestId('botaoPesquisar').click();
  const name = page.getByText(productName, { exact: true });
  await expect(name).toBeVisible();
  await name.locator('xpath=..').getByRole('link', { name: 'Detalhes' }).click();
  await expect(page.getByRole('heading', { name: productName, exact: true })).toBeVisible();
}

test.describe('Product discovery and shopping list', () => {
  test.use({ userRole: 'admin' });

  test('searches for a test product and displays its details', async ({ page, shopper, product }) => {
    await login(page, shopper.data);
    await openOwnProduct(page, product.data.nome);
    await expect(page.getByText(`R$: ${product.data.preco}`, { exact: true })).toBeVisible();
    await expect(page.getByText(`Quantidade: ${product.data.quantidade}`, { exact: true })).toBeVisible();
    await expect(page.getByText(`Descrição: ${product.data.descricao}`, { exact: true })).toBeVisible();
  });

  test('adds a test product to the shopping list and clears it', async ({ page, shopper, product }) => {
    await login(page, shopper.data);
    await openOwnProduct(page, product.data.nome);
    await page.getByRole('button', { name: 'Adicionar a lista' }).click();
    await expect(page).toHaveURL(/\/minhaListaDeProdutos(?:$|[?#])/);
    await expect(page.getByText(`Produto:${product.data.nome}`, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Limpar Lista' }).click();
    await expect(page.getByText('Seu carrinho está vazio')).toBeVisible();
    await expect(page.getByText(`Produto:${product.data.nome}`, { exact: true })).toHaveCount(0);
  });
});
