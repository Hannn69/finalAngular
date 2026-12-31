import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem, Order } from '../models/order.model';

const API_URL = `${environment.apiUrl}/orders`;

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);

  // Only the orders of the signed-in customer
  readonly orders = signal<Order[]>([]);

  async load(): Promise<void> {
    this.orders.set(await firstValueFrom(this.http.get<Order[]>(API_URL)));
  }

  // We only send ids and quantities. The API looks up the prices.
  placeOrder(cartItems: CartItem[]): Promise<Order> {
    const items = cartItems.map(item => ({ productId: item.product.id, quantity: item.quantity }));
    return firstValueFrom(this.http.post<Order>(API_URL, { items }));
  }
}
