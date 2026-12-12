const { pool } = require('../config/database');
const { success } = require('../utils/responseHandler');

exports.stats = async (req, res, next) => {
  try {
    const tables = ['products', 'categories', 'blogs', 'pages', 'testimonials', 'item_details', 'contacts', 'media'];
    const counts = {};
    for (const t of tables) {
      const [[r]] = await pool.query(`SELECT COUNT(*) AS c FROM ${t}`);
      counts[t] = r.c;
    }
    const [[unread]] = await pool.query('SELECT COUNT(*) AS c FROM contacts WHERE is_read = 0');
    const [recentContacts] = await pool.query(
      'SELECT id, name, email, subject, is_read, created_at FROM contacts ORDER BY id DESC LIMIT 5'
    );
    const [recentProducts] = await pool.query(
      'SELECT id, name, price, status, image FROM products ORDER BY id DESC LIMIT 5'
    );
    return success(res, { counts, unreadContacts: unread.c, recentContacts, recentProducts });
  } catch (e) {
    next(e);
  }
};
