USE `spoonly`;

-- Login: admin@spoonly.com / Admin@123   (change it after first login!)
INSERT IGNORE INTO admins (name, email, password) VALUES
('Super Admin', 'admin@spoonly.com', '$2a$10$3jz0lCcjqo0RfD7NYJhEgettk3nuZe6Emyd9ke6j5X58DOxx7O5dm');

-- Brand text (refreshed every time you run "npm run db:setup")
INSERT INTO settings (setting_key, setting_value) VALUES
('site_name', 'Spoonly'),
('site_tagline', 'Smart Way to Eat'),
('footer_text', 'Spoonly - Smart Way to Eat. Eco friendly disposable paper cutlery and tableware, manufactured by H K Hygiene LLP, Ahmedabad.'),
('seo_title', 'Spoonly - Smart Way to Eat | Eco Friendly Paper Cutlery'),
('seo_description', 'Spoonly - Eco Friendly Disposable Paper Cutlery. Smart Way to Eat. 100% compostable and biodegradable paper spoons, forks and knives. FSC certified, BPA free.')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

-- Everything below can be edited in the admin panel (never overwritten by this script)
INSERT IGNORE INTO settings (setting_key, setting_value) VALUES
('company_name', 'H K Hygiene LLP'),
('contact_email', 'support@spoonly.in'),
('contact_phone', '+91 98258 50599'),
('whatsapp_number', '919825850599'),
('contact_address', '703, Sarovar Complex, Nr. Samudra Complex, Off C.G. Road, Navrangpura, Ahmedabad-380009, Gujarat, India.'),
('working_hours', 'Mon - Sat, 9 am - 7 pm'),
('instagram_url', ''), ('facebook_url', ''), ('linkedin_url', ''), ('youtube_url', ''), ('twitter_url', ''), ('pinterest_url', ''),

('hero_title', 'Smart Way to Eat.'),
('hero_subtitle', 'Premium Disposable Tableware.'),
('hero_cta_text', 'Explore Products'),

('about_heading', 'Smart way to eat.'),
('about_text_1', 'SPOONLY makes hygienic, convenient and reliable disposable tableware for homes, caterers, restaurants, hotels and events.'),
('about_text_2', 'From a single spoon to a full place setting, we keep quality high, supply steady and prices fair. Our paper cutlery is compostable, biodegradable, BPA free and FSC certified, so you can replace plastic without compromise.'),
('about_badges', 'Plastic Free, Recyclable, Food Safe, Biodegradable'),
('stat_1_value', '100+'), ('stat_1_label', 'Products'),
('stat_2_value', '500+'), ('stat_2_label', 'Happy clients'),
('stat_3_value', '25+'), ('stat_3_label', 'Cities served'),
('stat_4_value', '100%'), ('stat_4_label', 'Biodegradable'),
('cta_heading', 'Make every serving special with SPOONLY.'),

('theme_blue', '#17A8CE'), ('theme_green', '#9BBA33'), ('theme_orange', '#F28B30'),
('theme_ink', '#07090D'), ('theme_forest', '#0F3D24'), ('theme_bg', '#DDF1F8'), ('theme_paper', '#FFFFFF'), ('theme_char', '#2B2F33'), ('theme_muted', '#555E68'),
('theme_font_heading', 'Outfit'), ('theme_font_body', 'Inter'), ('theme_radius', '0'), ('theme_radius_btn', '0');

INSERT IGNORE INTO menus (title, url, position, sort_order) VALUES
('Home', '/', 'header', 1),
('Products', '/products', 'header', 2),
('About', '/about', 'header', 3),
('Blog', '/blog', 'header', 4),
('Contact', '/contact', 'header', 5),
('Privacy Policy', '/privacy-policy', 'footer', 1),
('Terms & Conditions', '/terms', 'footer', 2);

INSERT IGNORE INTO pages (title, slug, content, status) VALUES
('Privacy Policy', 'privacy-policy',
'We respect your privacy. This page explains what information we collect when you use our website, how we use it, and the choices you have.

Information we collect
When you contact us we collect your name, email address, phone number and message so that we can reply to you.

How we use it
We only use your details to respond to your enquiry and to improve our service. We never sell your personal data.

Contact
If you have questions about this policy, write to us using the contact page.', 'active'),
('Terms & Conditions', 'terms-and-conditions',
'By using this website you agree to the following terms.

Use of the website
You agree to use the website lawfully and not to misuse its content or services.

Products and pricing
Product information may change without notice. Please contact us to confirm availability, packing and pricing.

Changes
We may update these terms from time to time. Continued use of the website means you accept the updated terms.', 'active');

-- first certificate (only while the list is empty; add / change logos in Admin -> Certifications)
INSERT INTO certifications (name, subtitle, image, sort_order)
SELECT 'ISO 9001:2015', 'Quality Management System', '/uploads/certifications/iso-9001-2015.svg', 1 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM certifications);
-- the other certificates, each added once by name
INSERT INTO certifications (name, subtitle, image, sort_order)
SELECT * FROM (
  SELECT 'FSC Certified' AS name, 'Responsibly sourced paper' AS subtitle, '/uploads/certifications/fsc-certified.svg' AS image, 2 AS sort_order UNION ALL
  SELECT 'BPA Free', 'Safe for food and drinks', '/uploads/certifications/bpa-free.svg', 3 UNION ALL
  SELECT 'Food Grade Safe', 'Safe for direct food contact', '/uploads/certifications/food-grade.svg', 4 UNION ALL
  SELECT '100% Compostable', 'Biodegradable, plastic-free materials', '/uploads/certifications/compostable.svg', 5
) AS c WHERE NOT EXISTS (SELECT 1 FROM certifications x WHERE x.name = c.name);

-- About page "Item details" (only while the list is empty; edit in Admin -> Item Details)
INSERT INTO item_details (title, details, image, sort_order)
SELECT * FROM (
  SELECT 'Strong, Durable & Leak-Resistant' AS title, 'Thick, firm tableware that holds curries, gravies and liquids without bending, soaking through or leaking, from the first bite to the last.' AS details, '/uploads/items/leak-resistant.svg' AS image, 1 AS sort_order UNION ALL
  SELECT 'Perfect for Hot & Cold Food', 'Serve hot dal, soups and chai or chilled desserts and drinks. No melting, no smell and no change in taste.', '/uploads/items/hot-cold.svg', 2 UNION ALL
  SELECT 'Saves Washing Time & Water', 'Serve, use and dispose. No dishwashing after events and parties, so you save time, labour and litres of water.', '/uploads/items/saves-water.svg', 3 UNION ALL
  SELECT 'Compostable & Plastic-Free', 'Made from biodegradable, responsibly sourced materials that return to nature, a clean swap for single-use plastic.', '/uploads/items/compostable.svg', 4
) AS i WHERE NOT EXISTS (SELECT 1 FROM item_details);
