const BaseModel = require('./BaseModel');

module.exports = new BaseModel('contacts', ['name', 'email', 'phone', 'subject', 'message', 'is_read'], {
  searchFields: ['name', 'email', 'subject'],
});
