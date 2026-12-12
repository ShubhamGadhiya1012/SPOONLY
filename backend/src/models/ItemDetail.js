const BaseModel = require('./BaseModel');

// "Item details" blocks on the About page: heading + details + image (Admin -> Item Details)
module.exports = new BaseModel('item_details', ['title', 'details', 'image', 'sort_order', 'status'], {
  searchFields: ['title', 'details'],
  orderBy: 'item_details.sort_order ASC, item_details.id ASC',
});
