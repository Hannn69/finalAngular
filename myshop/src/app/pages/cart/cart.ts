import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-cart',
  imports: [DatePipe],
  templateUrl: './cart.html'
})
export class Cart {
  private cartService = inject(CartService);
  private router = inject(Router);

  items = this.cartService.getItems();
  history = inject(OrderService).orders;

  goToCheckout(): void {
    this.router.navigate(['/checkout']);
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity < 1) return;
    this.cartService.updateQuantity(productId, quantity);
    this.items = this.cartService.getItems();
  }

  remove(productId: number): void {
    this.cartService.removeFromCart(productId);
    this.items = this.cartService.getItems();
  }

  get total(): number {
    return this.cartService.getTotal();
  }
}
