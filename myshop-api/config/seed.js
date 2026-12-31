const unsplash = id => `https://images.unsplash.com/photo-${id}?w=400&q=80`;
const product = (id, name, price, category, image, description) => ({ id, name, price, category, image, description });

// Same list as SEED_PRODUCTS in the Angular product.service.ts
export const SEED_PRODUCTS = [
  product(3, 'RTX 5090', 1999.99, 'Graphics Cards', unsplash('1591405351990-4726e331f141'), "NVIDIA's flagship GPU for 4K gaming and heavy AI/rendering workloads."),
  product(4, 'RTX 4090', 1599.99, 'Graphics Cards', unsplash('1591488320449-011701bb6704'), 'High-end GPU with excellent 4K performance and ray tracing.'),
  product(5, 'Intel Core Ultra 9 285K', 589.99, 'Processors', unsplash('1555617981-dac3880eac6e'), "Intel's flagship desktop CPU with hybrid performance cores."),
  product(6, 'Intel Core i9-14900K', 549.99, 'Processors', unsplash('1518770660439-4636190af475'), '24-core unlocked desktop processor built for gaming and productivity.'),
  product(7, 'AMD Ryzen 9 9950X3D', 699.99, 'Processors', unsplash('1591799264318-7e6ef8ddb7ea'), "AMD's top-tier 16-core 3D V-Cache CPU for gaming and multitasking."),
  product(8, 'AMD Ryzen 7 9800X3D', 479.99, 'Processors', unsplash('1591799264318-7e6ef8ddb7ea'), 'Best-in-class gaming CPU with 3D V-Cache technology.'),
  product(9, 'AMD Ryzen 7 7800X3D', 359.99, 'Processors', unsplash('1591799264318-7e6ef8ddb7ea'), 'A gaming favorite with 3D V-Cache for high frame rates.'),
  product(10, 'Corsair Dominator Platinum RGB 32GB DDR5-6000', 149.99, 'Memory', 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/2014_Corsair_Dominator_Platinum_2x4GB%2C_1866MHz.JPG/500px-2014_Corsair_Dominator_Platinum_2x4GB%2C_1866MHz.JPG', 'High-performance RGB desktop memory kit (2x16GB) built for gaming and overclocking.')
];
