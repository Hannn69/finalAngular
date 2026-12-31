import { db, save } from '../config/db.js';

export function getProducts() {
  return db.products;
}

export function findProduct(id) {
  return db.products.find(product => product.id === Number(id));
}

export function addProduct(data) {
  const lastId = Math.max(0, ...db.products.map(product => product.id));
  const product = { id: lastId + 1, ...data };
  db.products.push(product);
  save();
  return product;
}

export function updateProduct(product, data) {
  Object.assign(product, data);
  save();
}

export function deleteProduct(id) {
  db.products = db.products.filter(product => product.id !== id);
  save();
}
