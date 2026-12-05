const BaseModel = require('./BaseModel');

// images = JSON array of urls (first one is the cover and is copied to "image")
module.exports = new BaseModel(
  'products',
  ['category_id', 'name', 'slug', 'short_description', 'description', 'specs', 'price', 'image', 'images', 'model_color', 'model_3d', 'show_3d', 'is_featured', 'status'],
  {
    searchFields: ['name', 'short_description'],
    jsonFields: ['images'],
    join: 'LEFT JOIN categories c ON c.id = products.category_id',
    select: 'products.*, c.name AS category_name, c.slug AS category_slug, c.model_3d AS category_model',
  }
);
