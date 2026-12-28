export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || (err.name === 'PrismaClientValidationError' ? 400 : 500);
  const message =
    err.code === 'P2002'
      ? `A record with that unique value already exists (${err.meta?.target || 'field'})`
      : err.code === 'P2025'
      ? 'Requested record was not found'
      : err.message || 'Internal server error';

  if (statusCode >= 500) {
    console.error('[API Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}
