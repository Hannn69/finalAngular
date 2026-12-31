import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// Passwords are saved as "salt:hash", never as plain text
export function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

export function checkPassword(password, saved) {
  const [salt] = saved.split(':');
  const attempt = hashPassword(password, salt);
  return timingSafeEqual(Buffer.from(attempt), Buffer.from(saved));
}
