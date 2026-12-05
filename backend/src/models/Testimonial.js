const BaseModel = require('./BaseModel');

module.exports = new BaseModel('testimonials', ['name', 'designation', 'message', 'rating', 'image', 'status'], {
  searchFields: ['name', 'message'],
});
