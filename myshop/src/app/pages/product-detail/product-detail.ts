import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink],
  templateUrl: './product-detail.html'
})
export class ProductDetail {
  protected auth = inject(AuthService);
  private cartService = inject(CartService);

  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  product = inject(ProductService).getProduct(this.id);
  message = signal('');

  addToCart(): void {
    if (this.product) {
      this.cartService.addToCart(this.product);
      this.message.set(`${this.product.name} added to cart`);
      setTimeout(() => this.message.set(''), 2000);
    }
  }
}
