// npm run db:products -> gives every product its pictures (uploads/products/<slug>-1.jpg, -2.jpg, -3.jpg),
// fixes the 6 inch plate name, turns on the 3D view for the compartment plates, and lists the pictures
// in Admin -> Media Library. Safe to run again.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { db } = require('../config/environment');

(async () => {
  const conn = await mysql.createConnection({ host: db.host, port: db.port, user: db.user, password: db.password, database: db.database });
  const dir = path.join(__dirname, '../../uploads/products');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /-\d\.jpg$/i.test(f)).sort() : [];
  const bySlug = {};
  files.forEach((f) => { (bySlug[f.replace(/-\d\.jpg$/i, '')] ||= []).push(`/uploads/products/${f}`); });

  await conn.query("UPDATE products SET name = '6 Inch Round Plate' WHERE slug = 'round-plate-6-inch'");
  await conn.query("UPDATE products SET show_3d = 1 WHERE slug IN ('round-plate-9-inch-4cp','round-plate-12-inch-4cp','square-plate-2cp','square-plate-3cp','square-plate-5cp')");

  let set = 0;
  for (const [slug, list] of Object.entries(bySlug)) {
    const [r] = await conn.query('UPDATE products SET image = ?, images = ? WHERE slug = ?', [list[0], JSON.stringify(list), slug]);
    set += r.affectedRows;
  }
  console.log(`Pictures set on ${set} products`);

  let listed = 0;
  for (const f of files) {
    const url = `/uploads/products/${f}`;
    const [[row]] = await conn.query('SELECT COUNT(*) n FROM media WHERE url = ?', [url]);
    if (row.n) continue;
    await conn.query('INSERT INTO media (filename, original_name, url, mime_type, size, folder) VALUES (?, ?, ?, ?, ?, ?)',
      [f, f, url, 'image/jpeg', fs.statSync(path.join(dir, f)).size, 'products']);
    listed += 1;
  }
  console.log(`Added to Media Library: ${listed} pictures`);
  await conn.end();
})().catch((e) => { console.error('Failed:', e.message); process.exit(1); });
