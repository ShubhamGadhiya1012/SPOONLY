const crud = require('../utils/crudFactory');
const Page = require('../models/Page');

module.exports = crud(Page, { slugFrom: 'title' });
