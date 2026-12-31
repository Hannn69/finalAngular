import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../../models/product.model';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { ErrorService } from '../../services/error.service';
import { ProductService } from '../../services/product.service';

type SortOption = 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

@Component({
  selector: 'app-product-list',
  imports: [RouterLink, FormsModule],
  templateUrl: './product-list.html'
})
export class ProductList {
  protected auth = inject(AuthService);
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private errors = inject(ErrorService);

  allProducts = this.productService.products;
  message = signal('');
  productToDelete = signal<Product | null>(null);

  searchTerm = signal('');
  categoryFilter = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('category'));
  sortOption = signal<SortOption>('name-asc');

  categoryOptions = computed(() => [...new Set(this.allProducts().map(p => p.category))].sort());

  // The products after search, filter and sort
  products = computed(() => {
    const category = this.categoryFilter();
    const term = this.searchTerm().trim().toLowerCase();

    return this.allProducts()
      .filter(p => !category || p.category === category)
      .filter(p => p.name.toLowerCase().includes(term))
      .sort((a, b) => {
        switch (this.sortOption()) {
          case 'name-asc':
            return a.name.localeCompare(b.name);
          case 'name-desc':
            return b.name.localeCompare(a.name);
          case 'price-asc':
            return a.price - b.price;
          case 'price-desc':
            return b.price - a.price;
        }
      });
  });

  clearCategoryFilter(): void {
    this.categoryFilter.set(null);
  }

  confirmDelete(product: Product): void {
    this.productToDelete.set(product);
  }

  cancelDelete(): void {
    this.productToDelete.set(null);
  }

  async deleteConfirmed(): Promise<void> {
    const product = this.productToDelete();
    if (!product) return;
    try {
      await this.productService.deleteProduct(product.id);
    } catch (error) {
      this.errors.show(error);
    }
    this.productToDelete.set(null);
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.message.set(`${product.name} added to cart`);
    setTimeout(() => this.message.set(''), 2000);
  }
}
