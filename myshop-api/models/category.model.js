import { db, save } from '../config/db.js';

// Categories come from two places: the ones an admin added, and the ones products use
export function getCategoryNames() {
  const usedByProducts = db.products.map(product => product.category).filter(name => name !== '');
  return [...new Set([...db.categories, ...usedByProducts])];
}

export function countProducts(category) {
  return db.products.filter(product => product.category === category).length;
}

export function addCategory(name) {
  db.categories.push(name);
  save();
}

// Renaming to a name that already exists joins the two categories
export function renameCategory(oldName, newName) {
  const otherCategories = db.categories.filter(name => name !== oldName && name !== newName);
  db.categories = [...otherCategories, newName];
  changeProductCategory(oldName, newName);
  save();
}

// The products stay, but without a category
export function deleteCategory(name) {
  db.categories = db.categories.filter(category => category !== name);
  changeProductCategory(name, '');
  save();
}

function changeProductCategory(oldName, newName) {
  for (const product of db.products) {
    if (product.category === oldName) {
      product.category = newName;
    }
  }
}
