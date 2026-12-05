# Spoonly - Smart Way to Eat

Website + admin panel for Spoonly (eco friendly disposable paper cutlery & tableware, H K Hygiene LLP).

| Part | Tech | URL |
|------|------|-----|
| `frontend/` website | React + Vite, Three.js 3D scroll scene, GSAP, Lenis | http://localhost:5173 |
| `admin/` admin panel | React + Vite | http://localhost:5174 |
| `backend/` API | Node.js, Express, MySQL, JWT | http://localhost:5000 |

## Run it

1. Install **Node.js 18+** and **MySQL** (or XAMPP). Start MySQL.
2. Open `backend/.env` and set `DB_PASSWORD` if your MySQL root user has one.
3. In this folder:

```bash
npm run install:all     # install everything (once)
npm run db:setup        # create / upgrade the database + demo data (safe to repeat)
npm run dev             # start backend + admin + website
```

Open **http://localhost:5174** for the admin. Login: `admin@spoonly.com` / `Admin@123` (change it after the first login).

`npm run db:reset` deletes the whole database and starts again from the demo data.

## Where do I put my logo?

- **Easiest:** Admin -> Settings -> **General & Logo** -> upload your PNG. The website then uses it everywhere.
- Your original logo is already included untouched as `frontend/public/logo.png` and `admin/public/logo.png`.
  To replace it, overwrite those two files with your new PNG (keep the same name).

## Colours, fonts and corners (one place)

Admin -> Settings -> **Theme & Fonts**
- 6 colours (blue, green, orange, dark background, light background, text). Every other shade is made from these, so one colour code controls the whole site and the admin.
- Heading font and body font: type any Google Font name.
- One corner radius used for every button, card, input and image.
Changes show instantly in the admin; click **Save** to publish them to the website.

## Text on the home page
Admin -> Settings -> **Home Page** (hero text, about text, numbers, closing heading).
The 3D scroll scene shows your first 5 categories: Admin -> **Categories** (name, description, highlights, which 3D object, order).

## Products
Each product can have many photos (first = cover, drag to reorder), a spec table and a 3D view colour.
Leave the price empty to show "Get a quote". Set your WhatsApp number in Settings -> Contact Info to enable the WhatsApp Inquiry buttons.

More details are in the `docs/` folder.
