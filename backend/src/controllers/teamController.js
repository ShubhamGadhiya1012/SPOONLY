const crud = require('../utils/crudFactory');
const Team = require('../models/Team');

module.exports = crud(Team, { slugFrom: null });
