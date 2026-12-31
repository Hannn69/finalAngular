import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Order } from '../../models/order.model';
import { CartService } from '../../services/cart.service';
import { ErrorService } from '../../services/error.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-checkout',
  imports: [RouterLink],
  templateUrl: './checkout.html'
})
export class Checkout {
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private errors = inject(ErrorService);
  private router = inject(Router);

  private cartItems = this.cartService.getItems();
  private cartTotal = this.cartService.getTotal();

  sending = signal(false);
  order = signal<Order | null>(null); // empty until the API saves the order

  // Show the cart first, then the order the API saved
  items = computed(() => this.order()?.items ?? this.cartItems);
  total = computed(() => this.order()?.total ?? this.cartTotal);

  async placeOrder(): Promise<void> {
    this.sending.set(true);
    try {
      this.order.set(await this.orderService.placeOrder(this.cartItems));
      this.cartService.clearCart();
    } catch (error) {
      this.errors.show(error);
    }
    this.sending.set(false);
  }

  print(): void {
    window.print();
  }

  done(): void {
    this.router.navigate(['/']);
  }
}
