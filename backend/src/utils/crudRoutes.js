const express = require('express');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

// GET is public (only active records), write operations need an admin token
module.exports = (c, { rules = [], extra } = {}) => {
  const router = express.Router();
  if (extra) extra(router);
  router.get('/', optionalAuth, c.list);
  router.get('/:idOrSlug', optionalAuth, c.get);
  router.post('/', protect, rules, validate, c.create);
  router.put('/:id', protect, rules, validate, c.update);
  router.delete('/:id', protect, c.remove);
  return router;
};
