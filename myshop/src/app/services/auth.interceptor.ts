import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

// Runs on every request: adds the JWT and handles errors from the API
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Never send our token to another website
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const auth = inject(AuthService);
  const router = inject(Router);

  const token = auth.getToken();
  const request = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      // 401 with a token means it expired or was logged out, so sign in again
      if (error.status === 401 && token) {
        const wasSignedIn = auth.profile() !== null;
        auth.clearSession();
        if (wasSignedIn) {
          router.navigate(['/login']);
        }
      }
      const message = error.status === 0 ? 'Cannot reach the API. Is it running?' : error.error?.error;
      return throwError(() => new Error(message ?? 'Something went wrong.'));
    })
  );
};
