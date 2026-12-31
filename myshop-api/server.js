import { app } from './app.js';

const port = process.env.PORT || 8080;

app.listen(port, error => {
  if (error) {
    throw error;
  }
  console.log(`API running on http://localhost:${port}/api`);
});
