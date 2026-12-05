const crud = require('../utils/crudFactory');
const Product = require('../models/Product');
const productService = require('../services/productService');
const { success } = require('../utils/responseHandler');

// keep the cover image (image) in sync with the first gallery image
const beforeSave = (data) => {
  if (Array.isArray(data.images)) {
    data.images = data.images.filter(Boolean);
    data.image = data.images[0] || null;
  }
};

module.exports = {
  ...crud(Product, { slugFrom: 'name', filterFields: ['category_id', 'is_featured'], beforeSave }),
  related: async (req, res, next) => {
    try {
      return success(res, await productService.getRelated(req.params.idOrSlug, 4));
    } catch (e) {
      next(e);
    }
  },
};
