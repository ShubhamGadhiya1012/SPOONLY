const { error } = require('../utils/responseHandler');
const { env } = require('../config/environment');

exports.notFound = (req, res) => error(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  console.error('❌', err.code || err.name, '-', err.message);
  let status = err.status || 500;
  let message = err.message || 'Server error';

  if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    message = 'A record with this value already exists.';
  } else if (err.code === 'ER_BAD_NULL_ERROR' || err.code === 'ER_NO_DEFAULT_FOR_FIELD') {
    status = 400;
    message = 'A required field is missing.';
  } else if (['ECONNREFUSED', 'ER_BAD_DB_ERROR', 'ER_ACCESS_DENIED_ERROR', 'ER_NO_SUCH_TABLE'].includes(err.code)) {
    status = 503;
    message = `Database problem (${err.code}). Check MySQL is running and run "npm run db:setup" in the backend folder.`;
  } else if (err.name === 'MulterError') {
    status = 400;
    if (err.code === 'LIMIT_FILE_SIZE') message = 'File is too large. Maximum size is 25 MB.';
  }

  if (env === 'production' && status === 500) message = 'Server error';
  return error(res, message, status);
};
