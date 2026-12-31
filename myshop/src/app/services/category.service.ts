import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

const API_URL = `${environment.apiUrl}/categories`;

export interface Category {
  name: string;
  count: number;
}

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);

  readonly categories = signal<Category[]>([]);

  async load(): Promise<void> {
    this.categories.set(await firstValueFrom(this.http.get<Category[]>(API_URL)));
  }

  async add(name: string): Promise<void> {
    await firstValueFrom(this.http.post(API_URL, { name }));
    await this.load();
  }

  // The API also updates the products in this category
  async rename(oldName: string, newName: string): Promise<void> {
    await firstValueFrom(this.http.put(`${API_URL}/${encodeURIComponent(oldName)}`, { name: newName }));
    await this.load();
  }

  async remove(name: string): Promise<void> {
    await firstValueFrom(this.http.delete(`${API_URL}/${encodeURIComponent(name)}`));
    await this.load();
  }
}
