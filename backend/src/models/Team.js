const BaseModel = require('./BaseModel');

module.exports = new BaseModel('team', ['name', 'designation', 'bio', 'linkedin', 'image', 'status'], {
  searchFields: ['name', 'designation'],
  orderBy: 'team.id ASC',
});
