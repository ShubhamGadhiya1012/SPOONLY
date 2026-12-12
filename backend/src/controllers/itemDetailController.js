const crud = require('../utils/crudFactory');
const ItemDetail = require('../models/ItemDetail');

module.exports = crud(ItemDetail, { slugFrom: null });
