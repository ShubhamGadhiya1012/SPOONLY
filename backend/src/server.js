const app = require('./app');
const { port } = require('./config/environment');
const { testConnection } = require('./config/database');

app.listen(port, async () => {
  console.log(`\n🚀 Spoonly API running on http://localhost:${port}`);
  try {
    await testConnection();
    console.log('✅ MySQL connected');
  } catch (e) {
    console.error('⚠️  MySQL not connected:', e.code || e.message);
    console.error('   → Start MySQL, check backend/.env, then run: npm run db:setup\n');
  }
});
