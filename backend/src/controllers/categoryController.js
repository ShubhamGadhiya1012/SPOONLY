const crud = require('../utils/crudFactory');
const Category = require('../models/Category');

module.exports = crud(Category, { slugFrom: 'name' });
