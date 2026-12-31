import { Router } from 'express';
import { addUser, deleteUser, getUsers, updateUser } from '../controllers/user.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';

export const userRoutes = Router();

userRoutes.get('/', adminOnly, getUsers);
userRoutes.post('/', adminOnly, addUser);
userRoutes.put('/:username', adminOnly, updateUser);
userRoutes.delete('/:username', adminOnly, deleteUser);
