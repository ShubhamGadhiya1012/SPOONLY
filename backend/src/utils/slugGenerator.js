const { pool } = require('../config/database');

const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Returns a slug that is unique inside `table` (adds -2, -3 ... if needed)
async function uniqueSlug(table, text, ignoreId = null) {
  const base = slugify(text) || 'item';
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const sql = `SELECT id FROM \`${table}\` WHERE slug = ?${ignoreId ? ' AND id <> ?' : ''} LIMIT 1`;
    const [rows] = await pool.query(sql, ignoreId ? [slug, ignoreId] : [slug]);
    if (!rows.length) return slug;
    i += 1;
    slug = `${base}-${i}`;
  }
}

module.exports = { slugify, uniqueSlug };
