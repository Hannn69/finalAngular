import express from 'express';
import { cors } from './middleware/cors.middleware.js';
import { handleError, notFound } from './middleware/error.middleware.js';
import { authRoutes } from './routes/auth.routes.js';
import { categoryRoutes } from './routes/category.routes.js';
import { orderRoutes } from './routes/order.routes.js';
import { productRoutes } from './routes/product.routes.js';
import { roleRoutes } from './routes/role.routes.js';
import { userRoutes } from './routes/user.routes.js';

export const app = express();

app.use(cors);
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);

app.use(notFound);
app.use(handleError);
