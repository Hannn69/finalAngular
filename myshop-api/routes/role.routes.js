import { Router } from 'express';
import { addRole, getRoles } from '../controllers/role.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';

export const roleRoutes = Router();

roleRoutes.get('/', adminOnly, getRoles);
roleRoutes.post('/', adminOnly, addRole);
