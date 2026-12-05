const crudRoutes = require('../utils/crudRoutes');
const c = require('../controllers/blogController');
const { blogRules } = require('../validators/blogValidator');

module.exports = crudRoutes(c, {
  rules: blogRules,
  extra: (r) => r.get('/:idOrSlug/related', c.related),
});
