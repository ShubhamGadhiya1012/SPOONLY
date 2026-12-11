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
  site_name: 'Spoonly',
  company_name: 'H K Hygiene LLP',
  site_tagline: 'Smart Way to Eat',
  footer_text: 'Spoonly - Smart Way to Eat. Eco friendly disposable paper cutlery and tableware.',
  hero_title: 'Smart Way to Eat.',
  hero_subtitle: 'Premium Disposable Tableware.',
  hero_cta_text: 'Explore Products',
  about_heading: 'Smart way to eat.',
  about_text_1: 'SPOONLY makes hygienic, convenient and reliable disposable tableware for homes, caterers, restaurants, hotels and events.',
  about_text_2: 'From a single spoon to a full place setting, we keep quality high, supply steady and prices fair.',
  about_badges: 'Plastic Free, Recyclable, Food Safe, Biodegradable',
  stat_1_value: '100+', stat_1_label: 'Products',
  stat_2_value: '500+', stat_2_label: 'Happy clients',
  stat_3_value: '25+', stat_3_label: 'Cities served',
  stat_4_value: '10+', stat_4_label: 'Years of trust',
  cta_heading: 'Make every serving special with SPOONLY.',
  home_view_all_text: 'View all Products',
  scene_about_title: 'Hygienic. Convenient. Reliable.',
  scene_plates_title: 'Plates', scene_plates_text: 'Wide rims and a solid base, ready for every meal.', scene_plates_word: 'PLATES',
  scene_cutlery_title: 'Spoons & Forks', scene_cutlery_text: 'Smooth, strong cutlery for every course.', scene_cutlery_word: 'CUTLERY',
  scene_bowls_title: 'Bowls', scene_bowls_text: 'Deep, steady bowls for soups, desserts and more.', scene_bowls_word: 'BOWLS',
  scene_cups_title: 'Cups & Glasses', scene_cups_text: 'Colourful cups and clear glasses for every drink.', scene_cups_word: 'CUPS',
  why_title: 'Why SPOONLY', scene_why_word: 'TABLE',
  why_1_title: 'Hygienic', why_1_text: 'Clean, single-use tableware for every guest.',
  why_2_title: 'Convenient', why_2_text: 'Serve quickly and skip the washing up.',
  why_3_title: 'Reliable', why_3_text: 'The same quality for homes, hotels and large events.',
  working_hours: 'Mon - Sat, 9 am - 7 pm',
  marketed_by: 'H K Hygiene LLP',
  website_url: 'www.spoonly.in',
  contact_email: 'info@spoonly.in',
  contact_phone: '+91 98258 50599',
  whatsapp_number: '919825850599',
  contact_address: '703, Sarovar Complex, Nr. Samudra Complex, Off C.G. Road, Navrangpura, Ahmedabad-380009, Gujarat, India.',
  // two offices: office 1 = the fields above (India), office 2 = the fields below (USA)
  office1_label: 'India',
  office2_label: 'USA',
  office2_address: 'Kailor, 19 Greenridge Dr, Montville, NJ 07045, USA.',
  office2_phone: '+1 (201) 745-3303',
  office2_email: 'care@kailorusa.com',
  office2_website: 'www.kailorusa.com',
  office1_website: 'www.freshmor.in',

  // Home page photos + texts (Admin -> Settings -> Home Page)
  home_hero_image: '/uploads/general/home-hero.jpg',
  home_about_image: '/uploads/general/home-about.jpg',
  home_custom_image: '/uploads/general/home-custom.jpg',
  home_banner_image: '/uploads/general/home-banner.jpg',
  home_eyebrow: 'Premium eco-friendly tableware',
  home_range_title: 'Tableware for every table.',
  home_range_text: 'Plates, bowls, cups and paper cutlery in one place. Strong, food safe and ready for bulk orders.',
  home_custom_title: 'Your logo on every cup.',
  home_custom_text: 'Bulk orders and custom printing for cafes, caterers, hotels and events. Tell us what you need and we send a quote within 24 hours.',
  home_banner_text: 'From a single event to a monthly supply, we deliver on time with steady quality and fair prices.',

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
  scene_plates_points: 'Round plates: 6, 7, 9, 10, 11 and 12 inch\nCompartment plates: 2, 3, 4 and 5 CP\nSturdy depth of 15 to 33 mm for hot meals',
  scene_cutlery_points: 'Spoon, fork and knife, 158 mm\nIce-cream and dessert spoon, 95 mm\nReady cutlery set with tissue',
  scene_bowls_points: 'Round bowls: 180, 230 and 350 ml\nDona square bowl, 120 ml\nDeep and steady for soups and desserts',
  scene_cups_points: 'Single wall, double wall and ripple wall\nSizes from 120 ml to 350 ml\nCustom logo printing on double wall cups',
};

// Fallback for the compact catalogue (used by the footer / home page when the API has no categories yet)
export const TRUST_MARKS = ['Plastic Free', 'Recyclable', 'Food Safe'];
