# Installation

## Requirements
Node.js 18+, MySQL 5.7+/8 or MariaDB.

## Steps
```bash
npm run install:all
# edit backend/.env  (DB_PASSWORD etc.)
npm run db:setup      # safe to run again, also upgrades an older database
npm run dev
```
- Website: http://localhost:5173
- Admin: http://localhost:5174  (admin@spoonly.com / Admin@123)
- API: http://localhost:5000/api/health

## Common problems
- **"Database problem (ECONNREFUSED)"** – MySQL is not running.
- **"Access denied"** – wrong `DB_USER` / `DB_PASSWORD` in `backend/.env`.
- **Admin says "Cannot reach the server"** – start the backend (`npm run dev:backend`).
- **Port already in use** – change `PORT` in `backend/.env` and `VITE_API_URL` in `admin/.env` and `frontend/.env`.
- **Forgot-password email** – without SMTP settings the email (with the reset link) is printed in the backend terminal.
- **Start from scratch** - `npm run db:reset` (deletes the database and re-creates the demo data).
- **Colours / fonts look wrong** - Admin -> Settings -> Theme & Fonts -> Reset to default, then Save.
- **3D scene is blank** - WebGL is turned off in your browser; the site then shows the same content as normal sections.
