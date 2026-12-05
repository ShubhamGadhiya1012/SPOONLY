const { verifyToken } = require('../helpers/tokenHelper');
const { error } = require('../utils/responseHandler');

const readToken = (req) => {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
};

exports.protect = (req, res, next) => {
  const token = readToken(req);
  if (!token) return error(res, 'Not authorized. Please login.', 401);
  try {
    req.admin = verifyToken(token);
    return next();
  } catch (e) {
    return error(res, 'Session expired. Please login again.', 401);
  }
};

// Adds req.admin when a valid token is sent, otherwise continues as a public visitor
exports.optionalAuth = (req, res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      req.admin = verifyToken(token);
    } catch (e) {
      /* ignore */
    }
  }
  next();
};
