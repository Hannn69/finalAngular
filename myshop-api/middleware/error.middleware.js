export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

// Every error ends up here. Express needs all four parameters.
export function handleError(error, req, res, next) {
  if (error.status) {
    res.status(error.status).json({ error: error.message });
  } else {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
}
