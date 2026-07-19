// 404 handler for unmatched routes
function notFound(req, res, next) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Centralized error handler. Any error passed to next(err), or thrown in an
// async route handler wrapped by asyncHandler, ends up here.
function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name === "MulterError") {
    return res.status(400).json({ message: `File upload error: ${err.message}` });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ message: err.message || "Something went wrong" });
}

module.exports = { notFound, errorHandler };
