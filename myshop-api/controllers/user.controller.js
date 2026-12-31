import { roleExists } from '../models/role.model.js';
import * as userModel from '../models/user.model.js';
import { createUser } from '../services/user.service.js';
import { fail, requireText } from '../utils/errors.js';

function getUserOrFail(username) {
  return userModel.findUser(username) ?? fail(404, 'User not found');
}

function checkRoleExists(name) {
  if (!roleExists(name)) {
    fail(400, 'Unknown role');
  }
}

// You cannot delete the main admin or your own account, or change their role
function isLocked(user, currentUser) {
  return user.username === 'admin' || user.username === currentUser.username;
}

export function getUsers(req, res) {
  res.json(userModel.getUsers().map(userModel.toPublicUser));
}

export function addUser(req, res) {
  const role = req.body?.role ?? 'customer';
  checkRoleExists(role);
  const user = createUser(req.body, role);
  res.status(201).json(userModel.toPublicUser(user));
}

export function updateUser(req, res) {
  const user = getUserOrFail(req.params.username);
  const name = requireText(req.body, 'name');
  const password = req.body.password;
  let role = user.role;

  if (!isLocked(user, req.user)) {
    role = req.body.role ?? user.role;
    checkRoleExists(role);
  }

  userModel.updateUser(user, { name, role, password });
  res.json(userModel.toPublicUser(user));
}

export function deleteUser(req, res) {
  const user = getUserOrFail(req.params.username);
  if (isLocked(user, req.user)) {
    fail(403, 'This account cannot be deleted');
  }

  userModel.deleteUser(user.username);
  res.sendStatus(204);
}
