import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import jwt from 'jsonwebtoken';

// Use a temporary data file so the tests never touch the real data.json
const folder = mkdtempSync(join(tmpdir(), 'myshop-'));
process.env.DB_FILE = join(folder, 'data.json');
process.env.JWT_SECRET = 'test-secret';
delete process.env.ADMIN_PASSWORD;

let server;
let adminToken;
let customerToken;

async function call(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await response.text();
  return { status: response.status, body: text && response.status !== 204 ? JSON.parse(text) : null };
}

before(async () => {
  const { app } = await import('./app.js');
  server = app.listen(0);

  const admin = await call('POST', '/auth/login', { username: 'admin', password: '123123' });
  adminToken = admin.body.token;

  const customer = await call('POST', '/auth/register', { username: 'sok', name: 'Sok', password: 'pw' });
  customerToken = customer.body.token;
});

after(() => {
  server.close();
  rmSync(folder, { recursive: true, force: true });
});

test('login and register', async () => {
  const wrong = await call('POST', '/auth/login', { username: 'sok', password: 'nope' });
  assert.equal(wrong.status, 401);

  const login = await call('POST', '/auth/login', { username: 'sok', password: 'pw' });
  assert.deepEqual(login.body.user, { username: 'sok', name: 'Sok', role: 'customer', access: 'customer' });

  const taken = await call('POST', '/auth/register', { username: 'sok', name: 'Other', password: 'pw' });
  assert.deepEqual(taken, { status: 409, body: { error: 'That username is already taken' } });

  const empty = await call('POST', '/auth/register', { username: ' ', name: 'Other', password: 'pw' });
  assert.deepEqual(empty, { status: 400, body: { error: 'username is required' } });

  const noBody = await call('POST', '/auth/login');
  assert.equal(noBody.status, 400);
});

test('only customers can reset a password', async () => {
  await call('POST', '/auth/register', { username: 'dara', name: 'Dara', password: 'old' });

  const reset = await call('POST', '/auth/reset-password', { username: 'dara', name: 'dara', password: 'new' });
  assert.equal(reset.status, 204);
  assert.equal((await call('POST', '/auth/login', { username: 'dara', password: 'old' })).status, 401);
  assert.equal((await call('POST', '/auth/login', { username: 'dara', password: 'new' })).status, 200);

  const admin = await call('POST', '/auth/reset-password', { username: 'admin', name: 'Admin', password: 'new' });
  assert.equal(admin.status, 404);
});

test('logout ends the session', async () => {
  const { body } = await call('POST', '/auth/login', { username: 'sok', password: 'pw' });
  assert.equal((await call('GET', '/auth/me', null, body.token)).body.username, 'sok');

  await call('POST', '/auth/logout', null, body.token);
  assert.equal((await call('GET', '/auth/me', null, body.token)).status, 401);
});

test('only accepts tokens we signed', async () => {
  const { username, role, exp, iat } = jwt.decode(customerToken);
  assert.deepEqual({ username, role }, { username: 'sok', role: 'customer' });
  assert.equal(exp - iat, 2 * 60 * 60);

  const [header, payload, signature] = customerToken.split('.');
  const adminPayload = Buffer.from(JSON.stringify({ username: 'admin', role: 'admin' })).toString('base64url');
  const badTokens = {
    'changed payload': [header, adminPayload, signature].join('.'),
    'changed signature': customerToken + 'x',
    'no signature': jwt.sign({ username: 'admin' }, '', { algorithm: 'none' }),
    'wrong secret': jwt.sign({ username: 'admin' }, 'other-secret'),
    expired: jwt.sign({ username: 'admin' }, 'test-secret', { expiresIn: -1 }),
    'not a token': 'hello'
  };
  for (const [reason, token] of Object.entries(badTokens)) {
    const response = await call('GET', '/auth/me', null, token);
    assert.deepEqual(response, { status: 401, body: { error: 'Invalid or expired token' } }, reason);
  }
});

test('products', async () => {
  const mouse = { name: 'Mouse', price: 10 };
  assert.equal((await call('GET', '/products')).body.length, 8);
  assert.equal((await call('GET', '/products/999')).status, 404);
  assert.equal((await call('POST', '/products', mouse)).status, 401);
  assert.equal((await call('POST', '/products', mouse, customerToken)).status, 403);
  assert.equal((await call('POST', '/products', { ...mouse, price: -1 }, adminToken)).status, 400);
  assert.equal((await call('POST', '/products', { ...mouse, price: '10' }, adminToken)).status, 400);

  const added = await call('POST', '/products', mouse, adminToken);
  assert.equal(added.status, 201);
  assert.deepEqual(added.body, { id: 11, name: 'Mouse', price: 10, category: '', image: '', description: '' });

  const updated = await call('PUT', '/products/11', { ...mouse, price: 12 }, adminToken);
  assert.equal(updated.body.price, 12);

  assert.equal((await call('DELETE', '/products/11', null, adminToken)).status, 204);
  assert.equal((await call('GET', '/products/11')).status, 404);
});

test('categories', async () => {
  const added = await call('POST', '/categories', { name: 'Cables' }, adminToken);
  assert.deepEqual(added.body, { name: 'Cables', count: 0 });
  assert.equal((await call('POST', '/categories', { name: 'cables' }, adminToken)).status, 409);
  assert.equal((await call('PUT', '/categories/Nothing', { name: 'x' }, adminToken)).status, 404);

  // Renaming or deleting a category also updates its products
  await call('PUT', '/categories/Memory', { name: 'RAM' }, adminToken);
  assert.equal((await call('GET', '/products/10')).body.category, 'RAM');

  const list = (await call('GET', '/categories')).body;
  assert.deepEqual(list, [
    { name: 'Cables', count: 0 },
    { name: 'RAM', count: 1 },
    { name: 'Graphics Cards', count: 2 },
    { name: 'Processors', count: 5 }
  ]);

  await call('DELETE', '/categories/RAM', null, adminToken);
  assert.equal((await call('GET', '/products/10')).body.category, '');
});

test('orders use the price from the server', async () => {
  const items = [{ productId: 3, quantity: 2, price: 0 }];
  const order = await call('POST', '/orders', { items }, customerToken);
  assert.equal(order.status, 201);
  assert.equal(order.body.number, 100001);
  assert.equal(order.body.total, 3999.98);

  assert.equal((await call('GET', '/orders', null, customerToken)).body.length, 1);
  assert.equal((await call('POST', '/orders', { items: [] }, customerToken)).status, 400);
  assert.equal((await call('POST', '/orders', { items: [{ productId: 3, quantity: 0 }] }, customerToken)).status, 400);
  assert.equal((await call('POST', '/orders', { items: [{ productId: 999, quantity: 1 }] }, customerToken)).status, 404);
  assert.equal((await call('POST', '/orders', { items }, adminToken)).status, 403);
});

test('users and roles', async () => {
  assert.equal((await call('GET', '/users', null, customerToken)).status, 403);

  const role = await call('POST', '/roles', { name: 'manager', access: 'admin' }, adminToken);
  assert.equal(role.status, 201);
  assert.equal((await call('POST', '/roles', { name: 'Manager', access: 'admin' }, adminToken)).status, 409);
  assert.equal((await call('POST', '/roles', { name: 'boss', access: 'king' }, adminToken)).status, 400);
  assert.equal((await call('GET', '/roles', null, adminToken)).body.length, 3);

  const vanna = { username: 'vanna', name: 'Vanna', password: 'pw' };
  assert.equal((await call('POST', '/users', { ...vanna, role: 'nobody' }, adminToken)).status, 400);
  const added = await call('POST', '/users', { ...vanna, role: 'manager' }, adminToken);
  assert.deepEqual(added.body, { username: 'vanna', name: 'Vanna', role: 'manager' });

  const updated = await call('PUT', '/users/vanna', { name: 'V', role: 'customer', password: 'pw2' }, adminToken);
  assert.deepEqual(updated.body, { username: 'vanna', name: 'V', role: 'customer' });
  assert.equal((await call('POST', '/auth/login', { username: 'vanna', password: 'pw2' })).status, 200);

  // The main admin keeps its role and cannot be deleted
  const admin = await call('PUT', '/users/admin', { name: 'Boss', role: 'customer' }, adminToken);
  assert.deepEqual(admin.body, { username: 'admin', name: 'Boss', role: 'admin' });
  assert.equal((await call('DELETE', '/users/admin', null, adminToken)).status, 403);

  assert.equal((await call('DELETE', '/users/vanna', null, adminToken)).status, 204);
  assert.equal((await call('DELETE', '/users/vanna', null, adminToken)).status, 404);
});

test('unknown routes return a JSON 404', async () => {
  assert.deepEqual(await call('GET', '/nothing'), { status: 404, body: { error: 'Not found' } });
});
