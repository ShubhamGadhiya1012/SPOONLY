const { body } = require('express-validator');

exports.blogRules = [body('title').trim().notEmpty().withMessage('Blog title is required')];
