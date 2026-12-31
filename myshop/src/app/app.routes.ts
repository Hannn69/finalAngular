import { Routes } from '@angular/router';
import { ProductList } from './pages/product-list/product-list';
import { ProductDetail } from './pages/product-detail/product-detail';
import { ProductForm } from './pages/product-form/product-form';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';
import { CategoryList } from './pages/category-list/category-list';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { ForgotPassword } from './pages/forgot-password/forgot-password';
import { ProfilePage } from './pages/profile/profile';
import { Users } from './pages/users/users';
import { Roles } from './pages/roles/roles';
import { adminGuard, authGuard, customerGuard, guestGuard } from './services/auth.guard';
import { CategoryService } from './services/category.service';
import { loadData } from './services/load-data';
import { OrderService } from './services/order.service';
import { ProductService } from './services/product.service';
import { UserService } from './services/user.service';

export const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'forgot-password', component: ForgotPassword, canActivate: [guestGuard] },
  { path: 'register', component: Register, canActivate: [guestGuard] },
  {
    path: '',
    canActivateChild: [authGuard],
    children: [
      { path: 'products', component: ProductList, resolve: { data: loadData(ProductService) } },
      { path: 'categories', component: CategoryList, resolve: { data: loadData(CategoryService) } },
      { path: 'products/add', component: ProductForm, canActivate: [adminGuard], resolve: { data: loadData(ProductService, CategoryService) } },
      { path: 'products/edit/:id', component: ProductForm, canActivate: [adminGuard], resolve: { data: loadData(ProductService, CategoryService) } },
      { path: 'products/:id', component: ProductDetail, resolve: { data: loadData(ProductService) } },
      { path: 'cart', component: Cart, canActivate: [customerGuard], resolve: { data: loadData(OrderService) } },
      { path: 'checkout', component: Checkout, canActivate: [customerGuard] },
      { path: 'profile', component: ProfilePage },
      { path: 'users', component: Users, canActivate: [adminGuard], resolve: { data: loadData(UserService) } },
      { path: 'roles', component: Roles, canActivate: [adminGuard], resolve: { data: loadData(UserService) } }
    ]
  },
  { path: '**', redirectTo: '' }
];
