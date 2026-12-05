const crud = require('../utils/crudFactory');
const Testimonial = require('../models/Testimonial');

module.exports = crud(Testimonial, { slugFrom: null });
