import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { fail } from '../utils/errors.js';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is missing. Add it to the .env file.');
}

// Ids of tokens that were logged out. Kept in memory, so a restart clears it.
const loggedOutTokens = new Set();

// After login, create a token signed with our secret
export function createToken(user) {
  const payload = { username: user.username, role: user.role };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '2h', jwtid: randomUUID() });
}

// Check that the token is really ours, was not changed and has not expired
export function verifyToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    fail(401, 'Invalid or expired token');
  }

  if (loggedOutTokens.has(payload.jti)) {
    fail(401, 'Please sign in');
  }
  return payload;
}

// A JWT works until it expires, so logout has to block it
export function blockToken(tokenId) {
  loggedOutTokens.add(tokenId);
}
