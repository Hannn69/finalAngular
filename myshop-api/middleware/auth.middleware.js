import { getAccess } from '../models/role.model.js';
import { findUser } from '../models/user.model.js';
import { verifyToken } from '../services/token.service.js';
import { fail } from '../utils/errors.js';

// Authentication: who are you?
export function requireLogin(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    fail(401, 'Please sign in');
  }

  const payload = verifyToken(token);
  const user = findUser(payload.username);
  if (!user) {
    fail(401, 'Please sign in');
  }

  req.tokenId = payload.jti;
  req.user = user;
  next();
}

// Authorization: what are you allowed to do?
// We use the role saved in the database, so a role change works right away.
function requireAccess(access) {
  return [
    requireLogin,
    (req, res, next) => {
      if (getAccess(req.user.role) !== access) {
        fail(403, 'Not allowed');
      }
      next();
    }
  ];
}

export const adminOnly = requireAccess('admin');
export const customerOnly = requireAccess('customer');
