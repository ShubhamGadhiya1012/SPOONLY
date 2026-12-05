# Project Overview

Spoonly (Smart Way to Eat) - eco friendly disposable paper cutlery and tableware by H K Hygiene LLP, Ahmedabad.

## Website (`frontend`)
- **Home** - one fixed 3D (Three.js) canvas driven by scroll: the tableware flies in, a plate spins, spoon and fork lock together, a top-down place setting, then one animated 3D group per category. Followed by featured products, about + numbers, blog and a closing section.
- **Products** (category filter, search, 3D tilt cards), **Product details** (photo gallery with full screen view and swipe, 3D view tab, spec table, WhatsApp / enquiry buttons), **About**, **Blog**, **Contact**, Privacy, Terms, 404.
- Responsive for phone, tablet and desktop. The 3D scene lowers its quality on phones, pauses when it is off screen and falls back to normal sections when WebGL is not available.

## Admin (`admin`)
Dashboard, Products (multi photo gallery), Categories (3D object + highlights), Pages, Blogs (no categories), Menus, Media Library, Testimonials, Team, Contact Messages and Settings: **Theme & Fonts**, Home Page, General & Logo, Contact Info, Social Links, SEO.

## One theme for everything
`utils/theme.js` (same file in both apps) reads 9 settings (`theme_*`) and writes CSS variables: 6 colours, 2 fonts, 1 radius. All other colours use `color-mix()` on those variables. Text colour on top of each brand colour is chosen automatically for readability.

## Reusable building blocks
- Backend: `models/BaseModel.js`, `utils/crudFactory.js`, `utils/crudRoutes.js`.
- Admin: `utils/resources.js` describes every module (table columns + form fields); `ResourceList`, `ResourceForm`, `SettingsForm`, `ImageGallery`.
- Frontend 3D: `animations/three/models.js` (tableware shapes built in code), `ThreeCanvas.jsx` (renderer/lights), `Scene3D.jsx` (home scroll scene), `HeroModel.jsx` (product 3D viewer).
