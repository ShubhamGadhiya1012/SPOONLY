const { pool } = require('../config/database');

module.exports = {
  async findByEmail(email) {
    const [r] = await pool.query('SELECT * FROM admins WHERE email = ? LIMIT 1', [email]);
    return r[0] || null;
  },
  async findById(id) {
    const [r] = await pool.query('SELECT id, name, email, created_at FROM admins WHERE id = ? LIMIT 1', [id]);
    return r[0] || null;
  },
  async setResetToken(id, hash) {
    await pool.query(
      'UPDATE admins SET reset_token = ?, reset_expires = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE id = ?',
      [hash, id]
    );
  },
  async findByResetToken(hash) {
    const [r] = await pool.query('SELECT * FROM admins WHERE reset_token = ? AND reset_expires > NOW() LIMIT 1', [hash]);
    return r[0] || null;
  },
  async updatePassword(id, hash) {
    await pool.query('UPDATE admins SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?', [hash, id]);
  },
};
