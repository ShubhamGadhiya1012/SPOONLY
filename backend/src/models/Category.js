const BaseModel = require('./BaseModel');

// model_3d decides which 3D object is shown for this category on the home page scroll scene:
// plate | cutlery | bowl | cup | other
module.exports = new BaseModel(
  'categories',
  ['name', 'slug', 'description', 'highlights', 'model_3d', 'sort_order', 'image', 'status'],
  { searchFields: ['name'], orderBy: 'categories.sort_order ASC, categories.id ASC' }
);
