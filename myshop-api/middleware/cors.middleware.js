const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:4200';

// Let the Angular app call this API from another port
export function cors(req, res, next) {
  res.set('Access-Control-Allow-Origin', allowedOrigin);
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');

  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
  } else {
    next();
  }
}
