const crud = require('../utils/crudFactory');
const Certification = require('../models/Certification');

module.exports = crud(Certification, { slugFrom: null });
