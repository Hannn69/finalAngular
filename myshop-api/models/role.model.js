import { db, save } from '../config/db.js';

export function getRoles() {
  return db.roles;
}

export function roleExists(name) {
  return db.roles.some(role => role.name === name);
}

// A role can have any name, but its access is always 'admin' or 'customer'
export function getAccess(roleName) {
  return db.roles.find(role => role.name === roleName)?.access;
}

export function addRole(name, access) {
  const role = { name, access };
  db.roles.push(role);
  save();
  return role;
}
