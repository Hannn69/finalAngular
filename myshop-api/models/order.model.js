import { db, save } from '../config/db.js';

export function getOrdersOf(username) {
  return db.orders.filter(order => order.username === username);
}

export function addOrder({ username, items, total }) {
  const lastNumber = Math.max(100000, ...db.orders.map(order => order.number));
  const order = {
    number: lastNumber + 1,
    username,
    date: new Date().toISOString(),
    items,
    total
  };
  db.orders.unshift(order); // newest first
  save();
  return order;
}
