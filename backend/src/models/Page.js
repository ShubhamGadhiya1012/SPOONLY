const BaseModel = require('./BaseModel');

module.exports = new BaseModel('pages', ['title', 'slug', 'content', 'meta_title', 'meta_description', 'status'], {
  searchFields: ['title', 'slug'],
});
