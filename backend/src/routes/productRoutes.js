const crudRoutes = require('../utils/crudRoutes');
const c = require('../controllers/productController');
const { productRules } = require('../validators/productValidator');

module.exports = crudRoutes(c, {
  rules: productRules,
  extra: (r) => r.get('/:idOrSlug/related', c.related),
});
