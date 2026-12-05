# Database Documentation (MySQL, database name: `spoonly`)

Created by `database/schema.sql`. Demo data: `database/seeds/*.sql`. Run both with `npm run db:setup`.

| Table | Purpose | Main columns |
|-------|---------|--------------|
| admins | admin users | name, email, password (bcrypt), reset_token, reset_expires |
| pages | CMS pages | title, slug, content, meta_title, meta_description, status |
| categories | product categories + 3D scene | name, slug, description, highlights, model_3d (plate/cutlery/bowl/cup/other), sort_order, status |
| products | products | category_id → categories, name, slug, short_description, description, specs, price, image (cover), images (JSON list), model_color, is_featured, status |
| blogs | blog posts (no categories) | title, slug, excerpt, content, image, author, status |
| testimonials | customer reviews | name, designation, message, rating, image, status |
| team | team members | name, designation, bio, linkedin, image, status |
| contacts | website contact messages | name, email, phone, subject, message, is_read |
| media | uploaded files | filename, original_name, url, mime_type, size, folder |
| menus | header / footer links | title, url, position (header/footer), sort_order, status |
| settings | key/value settings | setting_key, setting_value (general, contact, social, `seo_*`, home page texts and `theme_*` colours / fonts / radius) |

`status` is `active` or `inactive`. Visitors only see `active` records.

`npm run db:setup` also upgrades an older database (adds new columns, removes blog categories and the first demo content) without deleting your own data.
