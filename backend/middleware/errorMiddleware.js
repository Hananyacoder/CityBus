const env = require("../config/env");

/**
 * Catches requests that do not match any defined route
 * and forwards a 404 error to the centralized error handler.
 */
function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

/**
 * Centralized Express error-handling middleware.
 * Any error passed to next(err) or thrown in an async/sync route lands here.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
    ...(env.nodeEnv === "development" && { stack: err.stack }),
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
