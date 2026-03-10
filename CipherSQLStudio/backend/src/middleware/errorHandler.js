/**
 * Global Express error handler.
 * Must be registered LAST (after all routes).
 */
const errorHandler = (err, req, res, _next) => {
  console.error('[ErrorHandler]', err.stack || err.message);

  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production'
      ? 'An internal server error occurred.'
      : err.message;

  res.status(statusCode).json({
    success: false,
    error: message,
  });
};

module.exports = errorHandler;
