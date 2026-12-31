// Stop the request and send this status and message to the client
export function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

// Get a text field from the request body, or stop if it is missing
export function requireText(body, field) {
  const value = body?.[field];
  if (typeof value !== 'string' || !value.trim()) {
    fail(400, `${field} is required`);
  }
  // Spaces can be part of a password, so leave those alone
  return field === 'password' ? value : value.trim();
}
