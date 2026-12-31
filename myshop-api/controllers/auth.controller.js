import { getAccess } from '../models/role.model.js';
import { findUser, toPublicUser, updateUser } from '../models/user.model.js';
import { checkPassword } from '../services/password.service.js';
import { blockToken, createToken } from '../services/token.service.js';
import { createUser } from '../services/user.service.js';
import { fail, requireText } from '../utils/errors.js';

function toProfile(user) {
  return { ...toPublicUser(user), access: getAccess(user.role) };
}

export function register(req, res) {
  const user = createUser(req.body, 'customer');
  res.status(201).json({ token: createToken(user), user: toProfile(user) });
}

export function login(req, res) {
  const username = requireText(req.body, 'username');
  const password = requireText(req.body, 'password');

  const user = findUser(username);
  if (!user || !checkPassword(password, user.password)) {
    fail(401, 'Wrong username or password');
  }
  res.json({ token: createToken(user), user: toProfile(user) });
}

// Forgot password: check the username and name. Admins cannot use this.
export function resetPassword(req, res) {
  const username = requireText(req.body, 'username');
  const name = requireText(req.body, 'name');
  const password = requireText(req.body, 'password');

  const user = findUser(username);
  const isCustomer = user && getAccess(user.role) !== 'admin';
  if (!isCustomer || user.name.toLowerCase() !== name.toLowerCase()) {
    fail(404, 'No customer account matches that username and name');
  }

  updateUser(user, { password });
  res.sendStatus(204);
}

export function logout(req, res) {
  blockToken(req.tokenId);
  res.sendStatus(204);
}

export function me(req, res) {
  res.json(toProfile(req.user));
}
