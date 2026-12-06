import type { APIRequestContext } from '@playwright/test';
import { environment } from '../config/env.js';

type ProductList = {
  quantidade: number;
  produtos: { _id: string; nome: string; descricao: string }[];
};

export class ProductsApi {
  constructor(private readonly request: APIRequestContext) {}

  async findByName(name: string): Promise<ProductList> {
    const response = await this.request.get(`${environment.apiBaseUrl}/produtos`, {
      params: { nome: name },
    });
    if (!response.ok()) {
      throw new Error(`Product lookup failed: ${response.status()} ${await response.text()}`);
    }
    return response.json();
  }

  async delete(id: string, authorization: string): Promise<void> {
    const response = await this.request.delete(`${environment.apiBaseUrl}/produtos/${encodeURIComponent(id)}`, {
      headers: { Authorization: authorization },
      timeout: 10_000,
    });
    if (!response.ok()) {
      throw new Error(`Failed to delete test product ${id}: ${response.status()} ${await response.text()}`);
    }
  }
}
