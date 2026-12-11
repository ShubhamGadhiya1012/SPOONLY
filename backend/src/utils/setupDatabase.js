// npm run db:setup  -> creates / upgrades the database and adds demo data (safe to run again)
// npm run db:reset  -> deletes the whole database first, then creates everything fresh
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { db } = require('../config/environment');

const hasColumn = async (conn, table, column) => {
  const [r] = await conn.query(
    'SELECT 1 FROM information_schema.columns WHERE table_schema = ? AND table_name = ? AND column_name = ?',
    [db.database, table, column]
  );
  return r.length > 0;
};

// Upgrades an older database (without losing your data)
async function migrate(conn) {
  const add = [
    ['products', 'images', 'LONGTEXT NULL'],
    ['products', 'specs', 'LONGTEXT NULL'],
    ['products', 'model_color', "VARCHAR(20) NOT NULL DEFAULT 'blue'"],
    ['products', 'model_3d', 'VARCHAR(20) NULL'],
    ['products', 'show_3d', 'TINYINT(1) NOT NULL DEFAULT 1'],
    ['categories', 'model_3d', "VARCHAR(20) NOT NULL DEFAULT 'plate'"],
    ['categories', 'highlights', 'TEXT NULL'],
    ['categories', 'sort_order', 'INT NOT NULL DEFAULT 0'],
  ];
  for (const [table, col, def] of add) {
    if (!(await hasColumn(conn, table, col))) {
      console.log(`  + adding ${table}.${col}`);
      await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${col}\` ${def}`);
    }
  }

  // blog categories were removed
  if (await hasColumn(conn, 'blogs', 'category_id')) {
    console.log('  - removing blog categories');
    try { await conn.query('ALTER TABLE blogs DROP FOREIGN KEY fk_blogs_category'); } catch (e) { /* ignore */ }
    await conn.query('ALTER TABLE blogs DROP COLUMN category_id');
  }
  await conn.query('DROP TABLE IF EXISTS blog_categories');

  // remove the first demo content (wooden spoon placeholders), only exact demo rows
  await conn.query("DELETE FROM products WHERE slug IN ('classic-teak-spoon','olive-wood-stirring-spoon','honey-dipper-spoon','festive-serving-set','everyday-duo-set','walnut-spatula','salt-spice-scoop')");
  await conn.query("DELETE FROM categories WHERE slug IN ('wooden-spoons','serving-sets','kitchen-tools')");
  await conn.query("DELETE FROM blogs WHERE slug IN ('how-to-care-for-your-wooden-spoons','why-we-carve-by-hand','choosing-the-right-spoon')");
  await conn.query("DELETE FROM testimonials WHERE name IN ('Aarti Shah','Rahul Mehta','Neha Patel')");
  await conn.query("DELETE FROM team WHERE name IN ('Kunal Desai','Mira Joshi','Imran Qureshi')");
  // placeholder contact details from the first version
  // settings the website no longer uses (removed from the admin panel)
  // catalogue PDF (Admin -> Settings -> General & Logo). INSERT IGNORE: only adds the rows when missing, never changes saved values
  await conn.query("INSERT IGNORE INTO settings (setting_key, setting_value) VALUES ('catalog_pdf', ''), ('catalog_label', 'Get Catalogue')");
  // home page photos + texts (Admin -> Settings -> Home Page). INSERT IGNORE: never changes saved values
  await conn.query("INSERT IGNORE INTO settings (setting_key, setting_value) VALUES ('home_hero_image', '/uploads/general/home-hero.jpg'), ('home_about_image', '/uploads/general/home-about.jpg'), ('home_custom_image', '/uploads/general/home-custom.jpg'), ('home_banner_image', '/uploads/general/home-banner.jpg'), ('home_eyebrow', 'Premium eco-friendly tableware'), ('home_range_title', 'Tableware for every table.'), ('home_range_text', 'Plates, bowls, cups and paper cutlery in one place. Strong, food safe and ready for bulk orders.'), ('home_custom_title', 'Your logo on every cup.'), ('home_custom_text', 'Bulk orders and custom printing for cafes, caterers, hotels and events. Tell us what you need and we send a quote within 24 hours.'), ('home_banner_text', 'From a single event to a monthly supply, we deliver on time with steady quality and fair prices.')");
  await conn.query("INSERT IGNORE INTO settings (setting_key, setting_value) VALUES ('office1_website', 'www.freshmor.in'), ('office2_website', 'www.kailorusa.com')");
  await conn.query("DELETE FROM settings WHERE setting_key IN ('hero_cap_1','hero_cap_2','hero_cap_3','seo_keywords','seo_og_image','seo_ga_id')");
  await conn.query("UPDATE settings SET setting_value = '' WHERE (setting_key = 'contact_phone' AND setting_value = '+91 98765 43210') OR (setting_key = 'contact_email' AND setting_value = 'hello@spoonly.com') OR (setting_key IN ('instagram_url','facebook_url') AND setting_value IN ('https://instagram.com','https://facebook.com'))");
}

(async () => {
  const conn = await mysql.createConnection({
    host: db.host, port: db.port, user: db.user, password: db.password, multipleStatements: true,
  });
  const dir = path.join(__dirname, '../../../database');
  const run = async (file) => {
    console.log('▶ Running', file);
    const sql = fs.readFileSync(path.join(dir, file), 'utf8').replace(/`spoonly`/g, `\`${db.database}\``);
    await conn.query(sql);
  };

  if (process.argv.includes('--reset')) {
    console.log('⚠ Dropping database', db.database);
    await conn.query(`DROP DATABASE IF EXISTS \`${db.database}\``);
  }

  await run('schema.sql');
  await conn.query(`USE \`${db.database}\``);
  console.log('▶ Checking for upgrades');
  await migrate(conn);
  await run('seeds/adminSeed.sql');
  await run('seeds/productSeed.sql');

  console.log('\n✅ Database ready!  Admin login → admin@spoonly.com / Admin@123');
  await conn.end();
})().catch((e) => {
  console.error('\n❌ Database setup failed:', e.message);
  process.exit(1);
});
