const { pool } = require('../config/database');

// Small generic model: one instance per table
class BaseModel {
  constructor(table, fields, opts = {}) {
    this.table = table;
    this.fields = fields;
    this.searchFields = opts.searchFields || [];
    this.hasStatus = fields.includes('status');
    this.join = opts.join || '';
    this.select = opts.select || `${table}.*`;
    this.orderBy = opts.orderBy || `${table}.id DESC`;
    this.jsonFields = opts.jsonFields || [];
  }

  // JSON columns (e.g. product images) are stored as text and returned as arrays
  parse(row) {
    if (!row) return row;
    this.jsonFields.forEach((f) => {
      if (typeof row[f] === 'string') {
        try { row[f] = JSON.parse(row[f]); } catch (e) { row[f] = []; }
      } else if (row[f] === null || row[f] === undefined) {
        row[f] = [];
      }
    });
    return row;
  }

  pick(data = {}) {
    const out = {};
    this.fields.forEach((f) => {
      if (data[f] === undefined) return;
      if (this.jsonFields.includes(f)) {
        out[f] = data[f] && typeof data[f] === 'object' ? JSON.stringify(data[f]) : data[f] === '' ? null : data[f];
      } else {
        out[f] = data[f] === '' ? null : data[f];
      }
    });
    return out;
  }

  async findAll({ search, page = 1, limit = 10, status, filters = {} } = {}) {
    const where = [];
    const params = [];
    if (status && this.hasStatus) {
      where.push(`${this.table}.status = ?`);
      params.push(status);
    }
    if (search && this.searchFields.length) {
      where.push(`(${this.searchFields.map((f) => `${this.table}.${f} LIKE ?`).join(' OR ')})`);
      this.searchFields.forEach(() => params.push(`%${search}%`));
    }
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && this.fields.includes(k)) {
        where.push(`${this.table}.${k} = ?`);
        params.push(v);
      }
    });
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const p = Math.max(1, parseInt(page, 10) || 1);
    const l = Math.min(200, Math.max(1, parseInt(limit, 10) || 10));

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM ${this.table} ${this.join} ${w}`, params);
    const [rows] = await pool.query(
      `SELECT ${this.select} FROM ${this.table} ${this.join} ${w} ORDER BY ${this.orderBy} LIMIT ? OFFSET ?`,
      [...params, l, (p - 1) * l]
    );
    return { rows: rows.map((r) => this.parse(r)), total, page: p, limit: l };
  }

  async findById(id) {
    const [r] = await pool.query(
      `SELECT ${this.select} FROM ${this.table} ${this.join} WHERE ${this.table}.id = ? LIMIT 1`,
      [id]
    );
    return this.parse(r[0]) || null;
  }

  async findBySlug(slug) {
    const [r] = await pool.query(
      `SELECT ${this.select} FROM ${this.table} ${this.join} WHERE ${this.table}.slug = ? LIMIT 1`,
      [slug]
    );
    return this.parse(r[0]) || null;
  }

  async create(data) {
    const d = this.pick(data);
    const keys = Object.keys(d);
    if (!keys.length) throw Object.assign(new Error('No data provided'), { status: 400 });
    const [res] = await pool.query(
      `INSERT INTO ${this.table} (${keys.map((k) => `\`${k}\``).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`,
      keys.map((k) => d[k])
    );
    return this.findById(res.insertId);
  }

  async update(id, data) {
    const d = this.pick(data);
    const keys = Object.keys(d);
    if (keys.length) {
      await pool.query(`UPDATE ${this.table} SET ${keys.map((k) => `\`${k}\` = ?`).join(', ')} WHERE id = ?`, [
        ...keys.map((k) => d[k]),
        id,
      ]);
    }
    return this.findById(id);
  }

  async remove(id) {
    const [r] = await pool.query(`DELETE FROM ${this.table} WHERE id = ?`, [id]);
    return r.affectedRows > 0;
  }
}

module.exports = BaseModel;
