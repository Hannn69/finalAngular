import * as roleModel from '../models/role.model.js';
import { fail, requireText } from '../utils/errors.js';

export function getRoles(req, res) {
  res.json(roleModel.getRoles());
}

export function addRole(req, res) {
  const name = requireText(req.body, 'name');
  const access = req.body.access;

  if (access !== 'admin' && access !== 'customer') {
    fail(400, 'access must be admin or customer');
  }
  if (roleModel.getRoles().some(role => role.name.toLowerCase() === name.toLowerCase())) {
    fail(409, 'That role already exists');
  }

  res.status(201).json(roleModel.addRole(name, access));
}
