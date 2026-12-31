import { Router } from 'express';
import { addCategory, deleteCategory, getCategories, renameCategory } from '../controllers/category.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';

export const categoryRoutes = Router();

// Anyone can look, only admins can change
categoryRoutes.get('/', getCategories);
categoryRoutes.post('/', adminOnly, addCategory);
categoryRoutes.put('/:name', adminOnly, renameCategory);
categoryRoutes.delete('/:name', adminOnly, deleteCategory);
