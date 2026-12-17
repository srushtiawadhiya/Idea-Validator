import { config } from '../config/index.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'NotFound', message: `No route for ${req.method} ${req.path}` });
}

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';

  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  res.status(statusCode).json({
    error: code,
    message: statusCode >= 500 && config.env === 'production'
      ? 'Something went wrong on our end. Please try again.'
      : err.message,
  });
}
