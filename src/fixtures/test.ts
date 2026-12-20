import { test as base } from '@playwright/test';
import { UsersApi } from '../api/users.api.js';
import { ProductsApi } from '../api/products.api.js';
import type { ProductData } from '../data/product.factory.js';
import { createUserData, type UserData, type UserRole } from '../data/user.factory.js';
import { environment } from '../config/env.js';

type UserFixtures = {
  userRole: UserRole;
  user: UserData;
  trackUser: (user: UserData) => UserData;
  trackProduct: (product: ProductData) => ProductData;
};

export const test = base.extend<UserFixtures>({
  userRole: ['normal', { option: true }],

  user: async ({ playwright, userRole }, use) => {
    const apiContext = await playwright.request.newContext({
      baseURL: environment.apiBaseUrl,
      timeout: 10_000,
    });

    const usersApi = new UsersApi(apiContext);
    let userId: string | undefined;
    try {
      const user = createUserData(userRole);
      userId = await usersApi.create(user);
      await use(user);
    } finally {
      try {
        // Delete only the user created by this fixture; the shared environment contains other users.
        if (userId) {
          await usersApi.delete(userId);
        }
      } finally {
        await apiContext.dispose();
      }
    }
  },

  trackUser: async ({ playwright }, use) => {
    const apiContext = await playwright.request.newContext({ baseURL: environment.apiBaseUrl, timeout: 10_000 });
    const usersApi = new UsersApi(apiContext);
    const users: UserData[] = [];
    const cleanup = async (): Promise<void> => {
      for (const user of users) {
        const result = await usersApi.findByEmail(user.email);
        // Refuse ambiguous or mismatched results rather than risk deleting another account.
        if (result.quantidade !== result.usuarios.length || result.usuarios.length > 1 ||
            result.usuarios.some((item) => item.email !== user.email || item.password !== user.password || !item._id)) {
          throw new Error(`Unexpected user lookup result for ${user.email}`);
        }
        for (const found of result.usuarios) {
          await usersApi.delete(found._id);
        }
      }
    };
    try {
      await use((user) => {
        // Tracking is restricted to factory-generated test identities to keep cleanup scoped.
        if (!/^test\.[0-9a-f-]{36}@example\.com$/i.test(user.email)) {
          throw new Error('Only uniquely generated test users may be tracked for cleanup');
        }
        users.push(user);
        return user;
      });
    } finally {
      try {
        await cleanup();
      } finally {
        await apiContext.dispose();
      }
    }
  },

  trackProduct: async ({ playwright, user }, use) => {
    const apiContext = await playwright.request.newContext({ baseURL: environment.apiBaseUrl, timeout: 10_000 });
    const productsApi = new ProductsApi(apiContext);
    const products: ProductData[] = [];
    const cleanup = async (): Promise<void> => {
      const ids: string[] = [];
      for (const product of products) {
        const result = await productsApi.findByName(product.nome);
        // Verify each match before collecting IDs so cleanup cannot target unrelated products.
        if (result.quantidade !== result.produtos.length ||
            result.produtos.some((item) => item.nome !== product.nome || item.descricao !== product.descricao || !item._id)) {
          throw new Error(`Unexpected product lookup result for ${product.nome}`);
        }
        ids.push(...result.produtos.map((item) => item._id));
      }
      if (ids.length > 0) {
        // Product deletion requires an admin token; use the test-owned admin fixture.
        const response = await apiContext.post('/login', {
          data: { email: user.email, password: user.password },
        });
        if (!response.ok()) {
          throw new Error(`Failed to authenticate for product cleanup: ${response.status()}`);
        }
        const body: { authorization?: string } = await response.json();
        if (!body.authorization) {
          throw new Error('Product cleanup login succeeded without an authorization token');
        }
        for (const id of ids) {
          await productsApi.delete(id, body.authorization);
        }
      }
    };
    try {
      await use((product) => {
        // Only factory-generated product names may be registered for automatic deletion.
        if (!/Test Product [0-9a-f-]{36}$/i.test(product.nome)) {
          throw new Error('Only uniquely generated test products may be tracked for cleanup');
        }
        products.push(product);
        return product;
      });
    } finally {
      try {
        await cleanup();
      } finally {
        await apiContext.dispose();
      }
    }
  },
});

export { expect } from '@playwright/test';
