const { pool } = require('../config/database');
const DEFAULTS = require('../utils/siteDefaults');

// Key / value store: general, contact, social and seo settings all live here
module.exports = {
  // empty values come back as the default text the website shows (utils/siteDefaults.js),
  // so the admin panel never shows a blank box for a text that is live on the website
  async getAll(prefix = null) {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM settings');
    const out = {};
    Object.entries(DEFAULTS).forEach(([k, v]) => { if (!prefix || k.startsWith(prefix)) out[k] = v; });
    rows.forEach((r) => {
      if (prefix && !r.setting_key.startsWith(prefix)) return;
      const v = r.setting_value;
      if (v !== null && v !== undefined && String(v).trim() !== '') out[r.setting_key] = v;
      else if (!(r.setting_key in DEFAULTS)) out[r.setting_key] = v ?? '';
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
