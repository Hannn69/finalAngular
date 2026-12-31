import { Router } from 'express';
import { login, logout, me, register, resetPassword } from '../controllers/auth.controller.js';
import { requireLogin } from '../middleware/auth.middleware.js';

export const authRoutes = Router();

authRoutes.post('/register', register);
authRoutes.post('/login', login);
authRoutes.post('/reset-password', resetPassword);
authRoutes.post('/logout', requireLogin, logout);
authRoutes.get('/me', requireLogin, me);
