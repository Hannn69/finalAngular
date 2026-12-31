import { addUser, findUser } from '../models/user.model.js';
import { fail, requireText } from '../utils/errors.js';

// Used by register and by the admin "Add User" form
export function createUser(body, role) {
  const username = requireText(body, 'username');
  const name = requireText(body, 'name');
  const password = requireText(body, 'password');

  if (findUser(username)) {
    fail(409, 'That username is already taken');
  }
  return addUser({ username, name, role, password });
}
