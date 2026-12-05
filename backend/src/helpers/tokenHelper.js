const jwt = require('jsonwebtoken');
const { jwt: cfg } = require('../config/environment');

exports.signToken = (payload) => jwt.sign(payload, cfg.secret, { expiresIn: cfg.expiresIn });
exports.verifyToken = (token) => jwt.verify(token, cfg.secret);
