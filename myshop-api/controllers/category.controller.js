import * as categoryModel from '../models/category.model.js';
import { fail, requireText } from '../utils/errors.js';

function checkCategoryExists(name) {
  if (!categoryModel.getCategoryNames().includes(name)) {
    fail(404, 'Category not found');
  }
}

export function getCategories(req, res) {
  const categories = categoryModel.getCategoryNames().map(name => ({
    name,
    count: categoryModel.countProducts(name)
  }));
  res.json(categories);
}

export function addCategory(req, res) {
  const name = requireText(req.body, 'name');
  const alreadyExists = categoryModel.getCategoryNames().some(c => c.toLowerCase() === name.toLowerCase());
  if (alreadyExists) {
    fail(409, 'That category already exists');
  }

  categoryModel.addCategory(name);
  res.status(201).json({ name, count: 0 });
}

export function renameCategory(req, res) {
  const oldName = req.params.name;
  checkCategoryExists(oldName);
  const newName = requireText(req.body, 'name');

  categoryModel.renameCategory(oldName, newName);
  res.json({ name: newName });
}

export function deleteCategory(req, res) {
  const name = req.params.name;
  checkCategoryExists(name);

  categoryModel.deleteCategory(name);
  res.sendStatus(204);
}
