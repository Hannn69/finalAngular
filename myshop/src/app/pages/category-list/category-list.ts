import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Category, CategoryService } from '../../services/category.service';
import { ErrorService } from '../../services/error.service';

@Component({
  selector: 'app-category-list',
  imports: [RouterLink, FormsModule],
  templateUrl: './category-list.html'
})
export class CategoryList {
  protected auth = inject(AuthService);
  private categoryService = inject(CategoryService);
  private errors = inject(ErrorService);

  categories = this.categoryService.categories;
  newCategoryName = signal('');
  editingCategory = signal<string | null>(null);
  editName = '';
  categoryToDelete = signal<Category | null>(null);

  async addCategory(): Promise<void> {
    const name = this.newCategoryName().trim();
    if (!name) return;
    try {
      await this.categoryService.add(name);
      this.newCategoryName.set('');
    } catch (error) {
      this.errors.show(error);
    }
  }

  startEdit(category: Category): void {
    this.editingCategory.set(category.name);
    this.editName = category.name;
  }

  cancelEdit(): void {
    this.editingCategory.set(null);
  }

  async saveEdit(): Promise<void> {
    const newName = this.editName.trim();
    const oldName = this.editingCategory();
    if (!newName || !oldName) return;

    try {
      if (newName !== oldName) {
        await this.categoryService.rename(oldName, newName);
      }
      this.editingCategory.set(null);
    } catch (error) {
      this.errors.show(error);
    }
  }

  confirmDeleteCategory(category: Category): void {
    this.categoryToDelete.set(category);
  }

  cancelDeleteCategory(): void {
    this.categoryToDelete.set(null);
  }

  async deleteCategoryConfirmed(): Promise<void> {
    const category = this.categoryToDelete();
    if (!category) return;
    try {
      await this.categoryService.remove(category.name);
    } catch (error) {
      this.errors.show(error);
    }
    this.categoryToDelete.set(null);
  }
}
