const logger = require('./logger');

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode || 500;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const status = err.status || 'error';

  // Log error using Winston (logs message and stack)
  logger.error('Error %d: %s', statusCode, err.message, { stack: err.stack });

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ status: 'fail', message: 'Invalid data', errors });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ status: 'fail', message: `Invalid ${err.path}: ${err.value}` });
  }

  res.status(statusCode).json({ status, message: err.message || 'Internal Server Error' });
};

module.exports = { AppError, errorHandler };
