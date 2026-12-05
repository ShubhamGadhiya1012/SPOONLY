const BaseModel = require('./BaseModel');

module.exports = new BaseModel('blogs', ['title', 'slug', 'excerpt', 'content', 'image', 'author', 'status'], {
  searchFields: ['title', 'excerpt'],
});
