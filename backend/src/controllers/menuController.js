const crud = require('../utils/crudFactory');
const Menu = require('../models/Menu');

module.exports = crud(Menu, { slugFrom: null });
