import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { environment } from '../environments/environment';
import { App } from './app';
import { routes } from './app.routes';
import { Profile } from './models/user.model';
import { Checkout } from './pages/checkout/checkout';
import { authInterceptor } from './services/auth.interceptor';
import { AuthService } from './services/auth.service';
import { CartService } from './services/cart.service';
import { ErrorService } from './services/error.service';
import { ProductService } from './services/product.service';

const admin: Profile = { username: 'admin', name: 'Admin', role: 'admin', access: 'admin' };
const customer: Profile = { username: 'cus', name: 'Cus', role: 'customer', access: 'customer' };
const product = { id: 3, name: 'RTX 5090', price: 10, category: 'GPU', image: '', description: '' };

describe('App', () => {
  let requests: HttpRequest<unknown>[];
  let answers: Record<string, unknown>;

  // Answers instead of the real API. A number means "fail with this status".
  const fakeApi: HttpInterceptorFn = req => {
    requests.push(req);
    const answer = answers[`${req.method} ${req.url.replace(environment.apiUrl, '')}`] ?? [];
    return typeof answer === 'number'
      ? throwError(() => new HttpErrorResponse({ status: answer, error: { error: 'API says no' } }))
      : of(new HttpResponse({ body: answer }));
  };

  beforeEach(() => {
    localStorage.clear();
    requests = [];
    answers = {};
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(withInterceptors([authInterceptor, fakeApi]))]
    });
  });

  async function loginAs(user: Profile): Promise<AuthService> {
    answers['POST /auth/login'] = { token: 'my-jwt', user };
    const auth = TestBed.inject(AuthService);
    await auth.login(user.username, 'pw');
    return auth;
  }

  it('should render the navbar brand after login', async () => {
    await loginAs(admin);
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('aside a')?.textContent).toContain('MyShop');
  });

  it('should send visitors to the login page', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/cart');
    expect(router.url).toBe('/login');
  });

  it('should keep customers out of admin pages', async () => {
    await loginAs(customer);
    const router = TestBed.inject(Router);
    for (const url of ['/users', '/roles', '/products/add', '/products/edit/1']) {
      await router.navigateByUrl(url);
      expect(router.url).toBe('/products');
    }
    await router.navigateByUrl('/cart');
    expect(router.url).toBe('/cart');
  });

  it('should keep admins out of customer pages', async () => {
    await loginAs(admin);
    const router = TestBed.inject(Router);
    for (const url of ['/cart', '/checkout']) {
      await router.navigateByUrl(url);
      expect(router.url).toBe('/products');
    }
    await router.navigateByUrl('/users');
    expect(router.url).toBe('/users');
  });

  it('should send the JWT only after login', async () => {
    const products = TestBed.inject(ProductService);
    await products.load();
    expect(requests.at(-1)?.headers.has('Authorization')).toBe(false);

    await loginAs(customer);
    await products.load();
    expect(requests.at(-1)?.headers.get('Authorization')).toBe('Bearer my-jwt');
  });

  it('should sign out when the token is no longer valid', async () => {
    const auth = await loginAs(customer);
    answers['GET /products'] = 401;
    await expect(TestBed.inject(ProductService).load()).rejects.toThrow('API says no');
    expect(auth.profile()).toBeNull();
    expect(auth.getToken()).toBeNull();
  });

  it('should stay signed out after a wrong password', async () => {
    answers['POST /auth/login'] = 401;
    const auth = TestBed.inject(AuthService);
    await expect(auth.login('cus', 'nope')).rejects.toThrow('API says no');
    expect(auth.profile()).toBeNull();
  });

  it('should place an order without sending prices', async () => {
    await loginAs(customer);
    const cart = TestBed.inject(CartService);
    cart.addToCart(product);
    cart.addToCart(product);
    answers['POST /orders'] = { number: 100001, username: 'cus', date: '', items: [{ product, quantity: 2 }], total: 20 };

    const checkout = TestBed.createComponent(Checkout).componentInstance;
    await checkout.placeOrder();

    expect(requests.at(-1)?.body).toEqual({ items: [{ productId: 3, quantity: 2 }] });
    expect(checkout.order()?.number).toBe(100001);
    expect(cart.getItems()).toEqual([]);
  });

  it('should keep the cart when the order fails', async () => {
    await loginAs(customer);
    const cart = TestBed.inject(CartService);
    cart.addToCart(product);
    answers['POST /orders'] = 400;

    await TestBed.createComponent(Checkout).componentInstance.placeOrder();

    expect(cart.getItems()).toHaveLength(1);
    expect(TestBed.inject(ErrorService).message()).toBe('API says no');
  });
});
