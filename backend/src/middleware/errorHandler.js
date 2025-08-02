const { logger } = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { ...error, message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.name === 'MongoError' && err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { ...error, message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
    error = { ...error, message, statusCode: 400 };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { ...error, message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { ...error, message, statusCode: 401 };
  }

  // OpenAI API errors
  if (err.message && err.message.includes('OpenAI')) {
    const message = 'AI service temporarily unavailable';
    error = { ...error, message, statusCode: 503 };
  }

  // Chroma vector database errors
  if (err.message && err.message.includes('Chroma')) {
    const message = 'Vector database service temporarily unavailable';
    error = { ...error, message, statusCode: 503 };
  }

  // Rate limiting errors
  if (err.message && err.message.includes('Too many requests')) {
    const message = 'Too many requests, please try again later';
    error = { ...error, message, statusCode: 429 };
  }

  // File upload errors
  if (err.message && err.message.includes('File too large')) {
    const message = 'File size exceeds the limit';
    error = { ...error, message, statusCode: 413 };
  }

  if (err.message && err.message.includes('Invalid file type')) {
    const message = 'Invalid file type. Only PDF, DOCX, and TXT files are allowed';
    error = { ...error, message, statusCode: 400 };
  }

  // Default error
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Server Error';

  // Don't leak error details in production
  const errorResponse = {
    success: false,
    error: {
      message: process.env.NODE_ENV === 'production' && statusCode === 500 
        ? 'Internal Server Error' 
        : message,
      ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
    },
    timestamp: new Date().toISOString(),
    path: req.path,
  };

  res.status(statusCode).json(errorResponse);
};

module.exports = {
  errorHandler
};
