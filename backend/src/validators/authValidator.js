const { body } = require('express-validator');

exports.loginRules = [
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];
exports.forgotRules = [body('email').trim().isEmail().withMessage('Enter a valid email address')];
exports.resetRules = [
  body('token').notEmpty().withMessage('Reset token is missing'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];
