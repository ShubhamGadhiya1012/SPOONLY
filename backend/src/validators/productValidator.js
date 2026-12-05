const { body } = require('express-validator');

exports.productRules = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('price').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Price must be a positive number'),
];
