import { Injectable } from '@angular/core';
import { CartItem } from '../models/order.model';
import { Product } from '../models/product.model';

const STORAGE_KEY = 'myshop-cart';

// The cart stays in the browser. It is sent to the API when the order is placed.
@Injectable({ providedIn: 'root' })
export class CartService {
  getItems(): CartItem[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private saveAll(items: CartItem[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  // Add to cart, or increase the quantity
  addToCart(product: Product): void {
    const items = this.getItems();
    const existing = items.find(i => i.product.id === product.id);
    if (existing) {
      existing.quantity++;
    } else {
      items.push({ product, quantity: 1 });
    }
    this.saveAll(items);
  }

  // Remove one item
  removeFromCart(productId: number): void {
    this.saveAll(this.getItems().filter(i => i.product.id !== productId));
  }

  updateQuantity(productId: number, quantity: number): void {
    const items = this.getItems();
    const item = items.find(i => i.product.id === productId);
    if (item) {
      item.quantity = quantity;
      this.saveAll(items);
    }
  }

  clearCart(): void {
    this.saveAll([]);
  }

  // Total price of the cart
  getTotal(): number {
    return this.getItems().reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  }
}
