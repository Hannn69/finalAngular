import { db, save } from '../config/db.js';
import { hashPassword } from '../services/password.service.js';

export function getUsers() {
  return db.users;
}

export function findUser(username) {
  return db.users.find(user => user.username === username);
}

export function addUser({ username, name, role, password }) {
  const user = { username, name, role, password: hashPassword(password) };
  db.users.push(user);
  save();
  return user;
}

export function updateUser(user, { name = user.name, role = user.role, password }) {
  user.name = name;
  user.role = role;
  // An empty password means "keep the old one"
  if (password) {
    user.password = hashPassword(String(password));
  }
  save();
}

export function deleteUser(username) {
  db.users = db.users.filter(user => user.username !== username);
  save();
}

// The user without the password, safe to send to the client
export function toPublicUser(user) {
  return { username: user.username, name: user.name, role: user.role };
}
