const BaseModel = require('./BaseModel');

module.exports = new BaseModel('media', ['filename', 'original_name', 'url', 'mime_type', 'size', 'folder'], {
  searchFields: ['original_name'],
});
