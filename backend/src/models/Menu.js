const BaseModel = require('./BaseModel');

module.exports = new BaseModel('menus', ['title', 'url', 'position', 'sort_order', 'status'], {
  searchFields: ['title', 'url'],
  orderBy: 'menus.position ASC, menus.sort_order ASC, menus.id ASC',
});
