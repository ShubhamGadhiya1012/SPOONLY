// npm run db:reviews -> deletes every testimonial and loads the local customer reviews from database/seeds/testimonialSeed.sql
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { db } = require('../config/environment');

(async () => {
  const conn = await mysql.createConnection({
    host: db.host, port: db.port, user: db.user, password: db.password, database: db.database, multipleStatements: true,
  });
  const sql = fs.readFileSync(path.join(__dirname, '../../../database/seeds/testimonialSeed.sql'), 'utf8');
  await conn.query(sql);
  await conn.query(fs.readFileSync(path.join(__dirname, '../../../database/seeds/teamSeed.sql'), 'utf8')); // sample team, only if the team is empty
  const [[{ n }]] = await conn.query('SELECT COUNT(*) n FROM testimonials');
  const [[{ t }]] = await conn.query('SELECT COUNT(*) t FROM team');
  console.log(`Team members in the database: ${t}`);
  console.log(`✅ Testimonials replaced, ${n} reviews now in the database`);
  await conn.end();
})().catch((e) => { console.error('❌ Failed:', e.message); process.exit(1); });
