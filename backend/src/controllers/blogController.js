const crud = require('../utils/crudFactory');
const Blog = require('../models/Blog');
const blogService = require('../services/blogService');
const { success } = require('../utils/responseHandler');

module.exports = {
  ...crud(Blog, { slugFrom: 'title' }),
  related: async (req, res, next) => {
    try {
      return success(res, await blogService.getRelated(req.params.idOrSlug, 3));
    } catch (e) {
      next(e);
    }
  },
};
