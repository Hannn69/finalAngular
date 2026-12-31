import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// Must be signed in
export const authGuard: CanActivateFn = () =>
  inject(AuthService).profile() ? true : inject(Router).createUrlTree(['/login']);

// Only for people who are not signed in
export const guestGuard: CanActivateFn = () =>
  inject(AuthService).profile() ? inject(Router).createUrlTree(['/products']) : true;

// Only admin
export const adminGuard: CanActivateFn = () =>
  inject(AuthService).isAdmin() ? true : inject(Router).createUrlTree(['/products']);

// Only customer
export const customerGuard: CanActivateFn = () =>
  inject(AuthService).isAdmin() ? inject(Router).createUrlTree(['/products']) : true;
