const { pool } = require('../config/database');
const Product = require('../models/Product');

// Other active products, same category first
exports.getRelated = async (idOrSlug, limit = 4) => {
  const p = /^\d+$/.test(idOrSlug) ? await Product.findById(idOrSlug) : await Product.findBySlug(idOrSlug);
  if (!p) return [];
  const [rows] = await pool.query(
    `SELECT products.*, c.name AS category_name, c.slug AS category_slug, c.model_3d AS category_model FROM products
     LEFT JOIN categories c ON c.id = products.category_id
     WHERE products.status = 'active' AND products.id <> ?
     ORDER BY (products.category_id <=> ?) DESC, products.id DESC LIMIT ?`,
    [p.id, p.category_id, limit]
  );
  return rows.map((r) => Product.parse(r));
};
