import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product } from '../models/product.model';

const API_URL = `${environment.apiUrl}/products`;

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);

  readonly products = signal<Product[]>([]);

  async load(): Promise<void> {
    this.products.set(await firstValueFrom(this.http.get<Product[]>(API_URL)));
  }

  getProduct(id: number): Product | undefined {
    return this.products().find(p => p.id === id);
  }

  async addProduct(product: Omit<Product, 'id'>): Promise<void> {
    await firstValueFrom(this.http.post(API_URL, product));
    await this.load();
  }

  async updateProduct(product: Product): Promise<void> {
    await firstValueFrom(this.http.put(`${API_URL}/${product.id}`, product));
    await this.load();
  }

  async deleteProduct(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`${API_URL}/${id}`));
    await this.load();
  }
}
