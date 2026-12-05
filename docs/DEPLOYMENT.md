# Deployment

1. **Database** – create a MySQL database, run `database/schema.sql` (and seeds if you want demo data). Change the default admin password.
2. **Backend** – copy to the server, create `backend/.env` with production values (`NODE_ENV=production`, strong `JWT_SECRET`, DB credentials, `CLIENT_URL`, `ADMIN_URL`, SMTP). Run `npm install --omit=dev` then `npm start` (use PM2 or systemd). Keep `backend/uploads` on persistent storage.
3. **Frontend & Admin** – set `VITE_API_URL=https://api.yourdomain.com/api` then `npm run build`. Upload each `dist/` folder to static hosting (Nginx, Netlify, Vercel...). Configure the host to serve `index.html` for all routes (SPA fallback).
4. **HTTPS** – put Nginx / a CDN in front with an SSL certificate.
5. **Admin URL in the navbar** – the "View website" link in `admin/src/components/navbar/AdminNavbar.jsx` points to localhost; change it to your site URL.
