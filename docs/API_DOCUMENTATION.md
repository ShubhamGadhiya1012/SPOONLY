# API Documentation

Base URL: `http://localhost:5000/api`. Responses: `{ success, message, data, meta? }`.
Protected routes need header `Authorization: Bearer <token>` (from `/auth/login`).

## Auth
| Method | Path | Access |
|--------|------|--------|
| POST | /auth/login `{email,password}` | public |
| GET | /auth/me | admin |
| POST | /auth/forgot-password `{email}` | public |
| POST | /auth/reset-password `{token,password}` | public |

## Content modules
`pages`, `products`, `categories`, `blogs`, `testimonials`, `team`, `menus` all share:

| Method | Path | Access |
|--------|------|--------|
| GET | /{module}?search=&page=&limit= | public (active only) / admin (all) |
| GET | /{module}/:idOrSlug | public / admin |
| POST | /{module} | admin |
| PUT | /{module}/:id | admin |
| DELETE | /{module}/:id | admin |

Extras: `GET /products?category_id=&is_featured=1`, `GET /products/:idOrSlug/related`, `GET /blogs/:idOrSlug/related`.

## Other
| Method | Path | Access |
|--------|------|--------|
| POST | /contacts `{name,email,phone,subject,message}` | public (website form) |
| GET / PUT / DELETE | /contacts, /contacts/:id | admin |
| GET | /media | admin |
| POST | /media/upload?folder=products (multipart field `files`) | admin |
| DELETE | /media/:id | admin |
| GET / PUT | /settings (also holds `theme_*` colours, fonts, radius and the home page texts) | GET public, PUT admin |
| GET / PUT | /seo | GET public, PUT admin |
| GET | /dashboard/stats | admin |
| GET | /health | public |

Uploaded files are served from `/uploads/<folder>/<file>`.

`products.images` is a JSON array of image urls (first one is the cover, also stored in `image`). Send `images: ["/uploads/products/a.jpg", ...]` when saving.
