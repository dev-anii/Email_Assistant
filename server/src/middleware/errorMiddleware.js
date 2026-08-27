function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `The endpoint ${req.method} ${req.originalUrl} was not found.`,
    },
  });
}

function globalErrorHandler(err, req, res, next) {
  console.error(`[Unhandled Error] ${req.method} ${req.originalUrl}:`, err);

  const statusCode = err.statusCode || (err.code === 'AUTH_EXPIRED' ? 401 : 500);

  res.status(statusCode).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.message || 'An unexpected error occurred on the server.',
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    },
  });
}

module.exports = { notFoundHandler, globalErrorHandler };
