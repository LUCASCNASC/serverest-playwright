import { expect, test } from '../../src/fixtures/test.js';
import { LoginPage } from '../../src/pages/login.page.js';
import type { Page } from '@playwright/test';

async function login(page: Page, email: string, password: string): Promise<void> {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(email, password);
  await expect(page).toHaveURL(/\/home(?:$|[?#])/);
}

for (const role of ['normal', 'admin'] as const) {
  test.describe(`Session for ${role}`, () => {
    test.use({ userRole: role });

    test('keeps the session after refreshing home', async ({ page, user }) => {
      await login(page, user.email, user.password);
      await page.reload();
      await expect(page).toHaveURL(/\/home(?:$|[?#])/);
      await expect(page.getByTestId('logout')).toBeVisible();
    });

    test('logs out and cannot reopen a protected page', async ({ page, user }) => {
      await login(page, user.email, user.password);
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
