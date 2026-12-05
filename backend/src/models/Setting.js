const { pool } = require('../config/database');

// Key / value store: general, contact, social and seo settings all live here
module.exports = {
  async getAll(prefix = null) {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM settings');
    const out = {};
    rows.forEach((r) => {
      if (!prefix || r.setting_key.startsWith(prefix)) out[r.setting_key] = r.setting_value;
    });
    return out;
  },
  async setMany(obj = {}) {
    const entries = Object.entries(obj).filter(([k]) => /^[a-z0-9_]+$/.test(k));
    for (const [key, value] of entries) {
      await pool.query(
        'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
        [key, value === null || value === undefined ? '' : String(value)]
      );
    }
  },
};
