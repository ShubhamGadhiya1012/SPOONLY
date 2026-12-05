const { validationResult } = require('express-validator');
const { error } = require('../utils/responseHandler');

exports.validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return error(res, errors[0].message, 422, errors);
};
