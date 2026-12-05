const { body } = require('express-validator');

exports.contactRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 120 }),
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 5000 }),
];
