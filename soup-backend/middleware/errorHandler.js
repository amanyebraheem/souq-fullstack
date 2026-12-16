const errorHandler = (err, req, res, next) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      message: `Duplicate value for ${field}. Please use another value.`,
    });
  }

  const statusCode =
    err.statusCode ||
    (err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500);

  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;
