import { Router } from 'express';
import { getOrders, placeOrder } from '../controllers/order.controller.js';
import { customerOnly } from '../middleware/auth.middleware.js';

export const orderRoutes = Router();

orderRoutes.get('/', customerOnly, getOrders);
orderRoutes.post('/', customerOnly, placeOrder);
