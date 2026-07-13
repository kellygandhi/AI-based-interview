const { nodeEnv } = require('../config/env');

// 404 handler for unmatched routes
function notFound(req, _res, next) {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
}

// Final error handler. Must be registered after all routes.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Mongoose duplicate key error (e.g. email already registered)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || { field: 'value' })[0];
    message = `That ${field} is already in use.`;
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}.`;
  }

  // Multer file upload errors
  if (err.name === 'MulterError') {
    statusCode = 400;
  }

  if (nodeEnv !== 'production') {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  if (err.retryAfter) {
    res.setHeader('Retry-After', String(err.retryAfter));
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(nodeEnv !== 'production' && err.stack ? { stack: err.stack } : {}),
  });
}

module.exports = { notFound, errorHandler };
