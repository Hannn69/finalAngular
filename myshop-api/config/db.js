import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { hashPassword } from '../services/password.service.js';
import { SEED_PRODUCTS } from './seed.js';

const projectFolder = dirname(import.meta.dirname);
const DB_FILE = process.env.DB_FILE || join(projectFolder, 'data.json');

// All the data lives in this object. Only the models use it.
export const db = load();
save();

export function save() {
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function load() {
  if (existsSync(DB_FILE)) {
    return JSON.parse(readFileSync(DB_FILE, 'utf8'));
  }

  // First run: start with one admin and the sample products
  const adminPassword = process.env.ADMIN_PASSWORD || '123123';
  return {
    users: [{ username: 'admin', name: 'Admin', role: 'admin', password: hashPassword(adminPassword) }],
    roles: [
      { name: 'admin', access: 'admin' },
      { name: 'customer', access: 'customer' }
    ],
    products: SEED_PRODUCTS,
    categories: [],
    orders: []
  };
}
