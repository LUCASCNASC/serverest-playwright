import type { APIRequestContext } from '@playwright/test';
import { expect, test as base } from './test.js';
import { environment } from '../config/env.js';
import { createProductData, type ProductData } from '../data/product.factory.js';
import { createUserData, type UserData } from '../data/user.factory.js';

type CreatedProduct = { data: ProductData; id: string };
type CreatedUser = { data: UserData; id: string };

type TestRecordFixtures = {
  apiContext: APIRequestContext;
  product: CreatedProduct;
  shopper: CreatedUser;
};

export const test = base.extend<TestRecordFixtures>({
  apiContext: async ({ playwright }, use) => {
    const apiContext = await playwright.request.newContext({
      baseURL: environment.apiBaseUrl,
      timeout: 10_000,
    });
    try {
      await use(apiContext);
    } finally {
      await apiContext.dispose();
    }
  },

  product: async ({ apiContext, user, trackProduct }, use) => {
    // Product creation is an admin-only API operation; `user` is configured as admin in its consuming specs.
    const data = trackProduct(createProductData());
    const login = await apiContext.post('/login', {
      data: { email: user.email, password: user.password },
    });
    expect(login.ok(), `Product setup login failed: ${login.status()}`).toBe(true);
    const { authorization }: { authorization?: unknown } = await login.json();
    if (typeof authorization !== 'string' || !authorization) {
      throw new Error('Product setup login returned no authorization token');
    }

    const response = await apiContext.post('/produtos', {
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

  shopper: async ({ apiContext, trackUser }, use) => {
    // Shopping-list scenarios need a normal account, not the admin used to create the product.
    const data = trackUser(createUserData('normal'));
    const response = await apiContext.post('/usuarios', { data });
    expect(response.status(), `User setup failed: ${await response.text()}`).toBe(201);
    const { _id }: { _id?: unknown } = await response.json();
    if (typeof _id !== 'string' || !_id) {
      throw new Error('User setup returned no user ID');
    }
    await use({ data, id: _id });
  },
});

export { expect } from './test.js';

