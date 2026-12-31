import * as orderModel from '../models/order.model.js';
import { findProduct } from '../models/product.model.js';
import { fail } from '../utils/errors.js';

// Use our own product data, so nobody can send a fake price.
// The product is copied so old orders keep the price that was paid.
function readOrderItem(item) {
  const quantity = item?.quantity;
  if (!Number.isInteger(quantity) || quantity < 1) {
    fail(400, 'quantity must be 1 or more');
  }

  const product = findProduct(item.productId);
  if (!product) {
    fail(404, 'Product not found');
  }
  return { product: { ...product }, quantity };
}

function getTotal(items) {
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  return Math.round(total * 100) / 100;
}

// Customers only see their own orders
export function getOrders(req, res) {
  res.json(orderModel.getOrdersOf(req.user.username));
}

export function placeOrder(req, res) {
  const requestedItems = req.body?.items;
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    fail(400, 'items is required');
  }

  const items = requestedItems.map(readOrderItem);
  const order = orderModel.addOrder({ username: req.user.username, items, total: getTotal(items) });
  res.status(201).json(order);
}
