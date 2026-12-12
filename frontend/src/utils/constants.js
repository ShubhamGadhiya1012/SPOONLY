export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export const DEFAULT_HEADER_LINKS = [
  { title: 'Home', url: '/' },
  { title: 'Products', url: '/products' },
  { title: 'About', url: '/about' },
  { title: 'Blog', url: '/blog' },
  { title: 'Contact', url: '/contact' },
];
export const DEFAULT_FOOTER_LINKS = [
  { title: 'Privacy Policy', url: '/privacy-policy' },
  { title: 'Terms & Conditions', url: '/terms' },
];

// Used when a setting has not been filled in the admin panel
export const SITE_DEFAULTS = {
  // menu bar "Catalogue" button. Admin -> General & Logo can upload a newer PDF; this bundled brochure is the fallback
  catalog_pdf: '/spoonly-catalogue.pdf',
  catalog_label: 'Catalogue',
  site_name: 'Spoonly',
  company_name: 'H K Hygiene LLP',
  site_tagline: 'Smart Way to Eat',
  footer_text: 'Spoonly - Smart Way to Eat. Eco friendly disposable paper cutlery and tableware.',
  hero_title: 'Smart Way to Eat.',
  hero_subtitle: 'Premium Disposable Tableware.',
  hero_cta_text: 'Explore Products',
  hero_bg_image: '/uploads/general/home-hero-bg.jpg',
  hero_bg_image_mobile: '/uploads/general/home-hero-mobile.jpg',
  about_heading: 'Smart way to eat.',
  about_text_1: 'SPOONLY makes hygienic, convenient and reliable disposable tableware for homes, caterers, restaurants, hotels and events.',
  about_text_2: 'From a single spoon to a full place setting, we keep quality high, supply steady and prices fair.',
  about_badges: 'Plastic Free, Recyclable, Food Safe, Biodegradable',
  stat_1_value: '100+', stat_1_label: 'Products',
  stat_2_value: '500+', stat_2_label: 'Happy clients',
  stat_3_value: '25+', stat_3_label: 'Cities served',
  stat_4_value: '100%', stat_4_label: 'Biodegradable',
  cta_heading: 'Make every serving special with SPOONLY.',
  home_view_all_text: 'View all Products',
  scene_about_title: 'Hygienic. Convenient. Reliable.',
  scene_about_images: '/uploads/general/about-scene-1.jpg\n/uploads/general/about-scene-2.jpg\n/uploads/general/about-scene-3.jpg',
  range_cutlery_title: 'Paper Cutlery',
  range_cutlery_text: 'Strong, smooth paper spoons, forks and knives that hold up to hot curries and thick desserts - and compost after use.',
  range_cutlery_points: 'Spoon, fork and knife, 158 mm\nIce-cream and dessert spoon, 95 mm\nReady cutlery set with tissue',
  range_cutlery_images: '/uploads/general/range-cutlery-1.jpg\n/uploads/general/range-cutlery-2.jpg\n/uploads/general/range-cutlery-3.jpg\n/uploads/general/range-cutlery-4.jpg',
  range_cutlery_link: '/products?category=paper-cutlery',
  range_cutlery_word: 'CUTLERY',
  range_cups_title: 'Paper Cups',
  range_cups_text: 'Single, double and ripple wall cups for tea, coffee and cold drinks - with your own logo printed on them.',
  range_cups_points: 'Single wall, double wall and ripple wall\nSizes from 120 ml to 350 ml\nCustom logo printing on double wall cups',
  range_cups_images: '/uploads/general/range-cups-1.jpg\n/uploads/general/range-cups-2.jpg\n/uploads/general/range-cups-3.jpg\n/uploads/general/range-cups-4.jpg',
  range_cups_link: '/products?category=cups',
  range_cups_word: 'CUPS',
  range_bagasse_title: 'Bagasse Products',
  range_bagasse_text: 'Plates, bowls and clamshells made from sugarcane fibre - sturdy for hot meals, safe for food and 100% compostable.',
  range_bagasse_points: 'Round and compartment plates, 6 to 12 inch\nBowls from 180 to 350 ml, dona square bowl\nClamshell boxes, 6 x 6 and 9 x 9 inch',
  range_bagasse_images: '/uploads/general/range-bagasse-1.jpg\n/uploads/general/range-bagasse-2.jpg\n/uploads/general/range-bagasse-3.jpg\n/uploads/general/range-bagasse-4.jpg',
  range_bagasse_link: '/products',
  range_bagasse_word: 'BAGASSE',
  working_hours: 'Mon-Sat: 9am - 7pm',
  marketed_by: 'H K Hygiene LLP',
  contact_email: 'support@spoonly.in',
  contact_phone: '98258 50599',
  whatsapp_number: '919825850599',
  contact_address: '703, Sarovar Complex, Nr. Samudra Complex, Off C.G. Road, Navrangpura, Ahmedabad-380009, Gujarat, India.',
  // two offices: office 1 = the fields above (India), office 2 = the fields below (USA)
  // About page "Item details" section heading (the items: Admin -> Item Details)
  items_eyebrow: 'Item details',
  items_title: 'Built for everyday serving',
  office1_label: 'India',
  office1_website: 'www.freshmor.in',
  office2_label: 'USA',
  office2_address: 'Kailor, 19 Greenridge Dr, Montville, NJ 07045, USA.',
  office2_phone: '+1 (201) 745-3303',
  office2_email: 'care@kailorusa.com',
  office2_website: 'www.kailorusa.com',

  // About / Mission / Vision (from the Spoonly catalogue)
  about_us_tagline: 'Sustainable Solutions for a Greener Tomorrow',
  about_us_1: 'Spoonly is a brand dedicated to delivering premium eco-friendly disposable tableware solutions for modern businesses and households. We specialize in high-quality paper cutlery and serveware that combine sustainability, durability, and elegant design.',
  about_us_2: 'Our products are crafted from biodegradable and responsibly sourced materials, offering a reliable alternative to plastic disposables. With a strong commitment to innovation and environmental responsibility, Spoonly aims to support a cleaner and greener future through sustainable dining solutions.',
  about_us_3: 'We believe that small changes create a big impact. By promoting eco-conscious products, we help businesses and consumers make smarter and more sustainable choices every day.',
  mission_text: 'Our mission is to deliver premium-quality biodegradable tableware products that meet international standards of safety, sustainability, and performance.',
  mission_points: 'Reducing plastic waste through eco-friendly alternatives.\nProviding reliable and food-safe disposable solutions.\nMaintaining high product quality and customer satisfaction.\nSupporting businesses with sustainable packaging and dining products.\nBuilding a greener future through responsible innovation and manufacturing.',
  vision_text_1: 'To become a leading global brand in sustainable disposable tableware by providing innovative and environmentally responsible alternatives to single-use plastic products.',
  vision_text_2: 'We envision a future where eco-friendly dining solutions become the first choice across homes, restaurants, events, and hospitality industries worldwide.',

  // Home page: scrolling "where it is used" strips (comma separated, Admin -> Home Page)
  trust_title: 'Trusted by businesses across world',
  trust_text: 'From roadside cafes to five-star hotels, airlines and big fat weddings - SPOONLY tableware serves every kind of kitchen, every single day.',
  trust_items_1: 'Catering Services, Event Planners, Food Courts, Airlines, Cloud Kitchens, Corporate Cafeterias, Restaurant Partners, Fast Food Chains',
  trust_items_2: 'Hotels, Restaurants, Hospitals, Weddings, Parties, Cafes, Bakeries, Schools, Offices, Takeaway Shops',

  // Sub text shown under each product scene of the home page scroll story (one point per line).
  // The category "Highlights" (Admin -> Categories) win over these when filled.
};

// Fallback for the compact catalogue (used by the footer / home page when the API has no categories yet)
export const TRUST_MARKS = ['Plastic Free', 'Recyclable', 'Food Safe'];
