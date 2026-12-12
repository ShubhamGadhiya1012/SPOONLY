const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const env = require('./config/environment');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

const allowedOrigins = [
  env.clientUrl,
  env.adminUrl,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
];

// no Content-Security-Policy: this app also serves the website (Google Fonts, inline styles, 3D textures)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(
  cors({
    origin: (origin, cb) => (!origin || allowedOrigins.includes(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS'))),
  })
);
if (env.env !== 'test') app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// ?download=1 makes the browser save the file instead of opening it (website "Catalogue" button)
app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
  setHeaders: (res, filePath) => {
    const q = res.req && res.req.query;
    if (q && q.download !== undefined) {
      const name = String(q.name || path.basename(filePath)).replace(/[^\w .-]/g, '') || 'download';
      res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
    }
  },
}));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'Spoonly API is running 🚀' }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/pages', require('./routes/pageRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));
app.use('/api/testimonials', require('./routes/testimonialRoutes'));
app.use('/api/team', require('./routes/teamRoutes'));
app.use('/api/certifications', require('./routes/certificationRoutes'));
app.use('/api/item-details', require('./routes/itemDetailRoutes'));
app.use('/api/contacts', require('./routes/contactRoutes'));
app.use('/api/media', require('./routes/mediaRoutes'));
app.use('/api/menus', require('./routes/menuRoutes'));
app.use('/api/seo', require('./routes/seoRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));

// Live server: the built website is in backend/public and the built admin in backend/public/admin.
// The folder does not exist while developing, so nothing changes on your PC.
const site = path.join(__dirname, '../public');
if (fs.existsSync(site)) {
  app.use(express.static(site));
  // page refresh on /products, /admin/blogs ...: send the app's index.html, React shows the page
  app.get(/^\/(?!api(\/|$)|uploads(\/|$))/, (req, res, next) => {
    if (path.extname(req.path)) return next(); // a missing file stays a 404
    const isAdmin = req.path === '/admin' || req.path.startsWith('/admin/');
    return res.sendFile(path.join(site, isAdmin ? 'admin/index.html' : 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
