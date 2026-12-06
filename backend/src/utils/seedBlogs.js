// npm run db:blogs -> adds 4 ready blog posts (cover images are in uploads/blogs).
// Safe to run again: posts whose slug already exists are skipped, nothing is overwritten.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { db } = require('../config/environment');

(async () => {
  const conn = await mysql.createConnection({
    host: db.host, port: db.port, user: db.user, password: db.password, database: db.database, multipleStatements: true,
  });
  const before = (await conn.query('SELECT COUNT(*) n FROM blogs'))[0][0].n;
  await conn.query(fs.readFileSync(path.join(__dirname, 'blogSeed.sql'), 'utf8'));
  const after = (await conn.query('SELECT COUNT(*) n FROM blogs'))[0][0].n;
  console.log(`Blogs before: ${before}, now: ${after} (${after - before} added)`);

  // list the blog pictures in Admin -> Media Library (files are in uploads/blogs; skipped when already listed)
  const dir = path.join(__dirname, '../../uploads/blogs');
  let listed = 0;
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    if (!/(-photo|^photo-.*)\.jpg$/i.test(f)) continue;
    const url = `/uploads/blogs/${f}`;
    const [[row]] = await conn.query('SELECT COUNT(*) n FROM media WHERE url = ?', [url]);
    if (row.n) continue;
    await conn.query('INSERT INTO media (filename, original_name, url, mime_type, size, folder) VALUES (?, ?, ?, ?, ?, ?)',
      [f, f, url, 'image/jpeg', fs.statSync(path.join(dir, f)).size, 'blogs']);
    listed += 1;
  }
  console.log(`Added to Media Library: ${listed} pictures`);
  await conn.end();
})().catch((e) => { console.error('Failed:', e.message); process.exit(1); });
