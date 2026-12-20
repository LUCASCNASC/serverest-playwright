import { expect, test } from '../../src/fixtures/test.js';
import { environment } from '../../src/config/env.js';
import { createProductData } from '../../src/data/product.factory.js';
import { createUserData } from '../../src/data/user.factory.js';

let email: string;
let productName: string;

test.use({ userRole: 'admin' });

test('cleans up tracked registrations and rejects unsafe identifiers', async ({ playwright, user, trackUser, trackProduct }) => {
  // These records are created deliberately so the fixture cleanup can be verified after this test.
  const registeredUser = trackUser(createUserData());
  const product = trackProduct(createProductData());
  email = registeredUser.email;
  productName = product.nome;

  expect(() => trackUser({ ...registeredUser, email: 'someone@example.com' })).toThrow();
  expect(() => trackProduct({ ...product, nome: 'someone else' })).toThrow();

  // Create the tracked records through the API; fixture teardown is responsible for deleting them.
  const api = await playwright.request.newContext({ baseURL: environment.apiBaseUrl });
  try {
    const userResponse = await api.post('/usuarios', { data: registeredUser });
    expect(userResponse.status()).toBe(201);
    const login = await api.post('/login', { data: { email: user.email, password: user.password } });
    expect(login.ok()).toBe(true);
    const { authorization } = await login.json();
    const productResponse = await api.post('/produtos', {
      data: product,
      headers: { Authorization: authorization },
    });
    expect(productResponse.status()).toBe(201);
  } finally {
    await api.dispose();
  }
});

test.afterAll(async ({ playwright }) => {
  expect(email).toBeTruthy();
  expect(productName).toBeTruthy();
  const api = await playwright.request.newContext({ baseURL: environment.apiBaseUrl });
  try {
    const userResponse = await api.get('/usuarios', { params: { email } });
    expect(userResponse.ok()).toBe(true);
    expect((await userResponse.json()).quantidade).toBe(0);
    const productResponse = await api.get('/produtos', { params: { nome: productName } });
    expect(productResponse.ok()).toBe(true);
    expect((await productResponse.json()).quantidade).toBe(0);
  } finally {
    await api.dispose();
  }
});
