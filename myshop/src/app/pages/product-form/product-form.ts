import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '../../models/product.model';
import { CategoryService } from '../../services/category.service';
import { ErrorService } from '../../services/error.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-form',
  imports: [FormsModule],
  templateUrl: './product-form.html'
})
export class ProductForm {
  private router = inject(Router);
  private productService = inject(ProductService);
  private errors = inject(ErrorService);

  categories = inject(CategoryService).categories;
  isEditMode = false;
  productId?: number;

  model: Omit<Product, 'id'> = {
    name: '',
    price: 0,
    category: '',
    image: '',
    description: ''
  };

  constructor() {
    const idParam = inject(ActivatedRoute).snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.productId = Number(idParam);
      const existing = this.productService.getProduct(this.productId);
      if (existing) {
        this.model = { ...existing };
      }
    }
  }

  async save(): Promise<void> {
    try {
      if (this.isEditMode && this.productId) {
        await this.productService.updateProduct({ ...this.model, id: this.productId });
      } else {
        await this.productService.addProduct(this.model);
      }
      this.router.navigate(['/']);
    } catch (error) {
      this.errors.show(error);
    }
  }
}
