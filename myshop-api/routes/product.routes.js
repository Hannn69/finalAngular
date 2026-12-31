import { Router } from 'express';
import { addProduct, deleteProduct, getProduct, getProducts, updateProduct } from '../controllers/product.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';

export const productRoutes = Router();

// Anyone can look, only admins can change
productRoutes.get('/', getProducts);
productRoutes.get('/:id', getProduct);
productRoutes.post('/', adminOnly, addProduct);
productRoutes.put('/:id', adminOnly, updateProduct);
productRoutes.delete('/:id', adminOnly, deleteProduct);
