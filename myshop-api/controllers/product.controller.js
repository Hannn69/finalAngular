import * as productModel from '../models/product.model.js';
import { fail, requireText } from '../utils/errors.js';

function getProductOrFail(id) {
  return productModel.findProduct(id) ?? fail(404, 'Product not found');
}

// Check the form data and keep only the fields we know
function readProduct(body) {
  const name = requireText(body, 'name');
  const { price, category = '', image = '', description = '' } = body;

  if (!Number.isFinite(price) || price < 0) {
    fail(400, 'price must be a number, 0 or more');
  }

  return {
    name,
    price,
    category: String(category).trim(),
    image: String(image),
    description: String(description)
  };
}

export function getProducts(req, res) {
  res.json(productModel.getProducts());
}

export function getProduct(req, res) {
  res.json(getProductOrFail(req.params.id));
}

export function addProduct(req, res) {
  const product = productModel.addProduct(readProduct(req.body));
  res.status(201).json(product);
}

export function updateProduct(req, res) {
  const product = getProductOrFail(req.params.id);
  productModel.updateProduct(product, readProduct(req.body));
  res.json(product);
}

export function deleteProduct(req, res) {
  const product = getProductOrFail(req.params.id);
  productModel.deleteProduct(product.id);
  res.sendStatus(204);
}
