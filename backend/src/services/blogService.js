const { pool } = require('../config/database');
const Blog = require('../models/Blog');

// latest other posts
exports.getRelated = async (idOrSlug, limit = 3) => {
  const b = /^\d+$/.test(idOrSlug) ? await Blog.findById(idOrSlug) : await Blog.findBySlug(idOrSlug);
  if (!b) return [];
  const [rows] = await pool.query(
    "SELECT * FROM blogs WHERE status = 'active' AND id <> ? ORDER BY id DESC LIMIT ?",
    [b.id, limit]
  );
  return rows;
};
