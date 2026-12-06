// One place that describes every admin module (columns for the table + fields for the form)
import { STATUS_OPTIONS } from './constants';

const status = { name: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS, default: 'active', side: true };
const slug = { name: 'slug', label: 'Slug', placeholder: 'auto-generated if empty', help: 'Used in the page URL' };

const FONT_SUGGESTIONS = [
  'Outfit', 'Inter', 'Poppins', 'Montserrat', 'Space Grotesk', 'Sora', 'Orbitron', 'Rajdhani', 'Exo 2', 'Chakra Petch',
  'Oxanium', 'Syne', 'Manrope', 'DM Sans', 'Plus Jakarta Sans', 'Urbanist', 'Lexend', 'Bebas Neue', 'Playfair Display',
  'Cormorant Garamond', 'Raleway', 'Nunito', 'Roboto', 'Open Sans', 'Lato',
];

export const resources = {
  pages: {
    title: 'Page', plural: 'Pages', basePath: '/pages', search: 'Search pages...',
    columns: [
      { key: 'title', label: 'Title' }, { key: 'slug', label: 'Slug' },
      { key: 'status', label: 'Status', type: 'status' }, { key: 'created_at', label: 'Created', type: 'date' },
    ],
    fields: [
      { name: 'title', label: 'Page title', required: true }, slug,
      { name: 'content', label: 'Content', type: 'textarea', rows: 14 },
      status,
    ],
  },
  products: {
    title: 'Product', plural: 'Products', basePath: '/products', search: 'Search products...',
    columns: [
      { key: 'image', label: '', type: 'image' }, { key: 'name', label: 'Name' },
      { key: 'category_name', label: 'Category' }, { key: 'images', label: 'Photos', type: 'count' },
      { key: 'show_3d', label: '3D', type: 'bool' }, { key: 'status', label: 'Status', type: 'status' },
    ],
    fields: [
      { name: 'name', label: 'Product name', required: true }, slug,
      { name: 'images', label: 'Product photos', type: 'gallery', folder: 'products' },
      { name: 'short_description', label: 'Short description', type: 'textarea', rows: 3 },
      { name: 'description', label: 'Full description', type: 'textarea', rows: 8 },
      { name: 'specs', label: 'Specifications', type: 'textarea', rows: 6, placeholder: 'Size: 8 inch\nMaterial: Food-grade paper\nPacks: 25, 50, 100', help: 'One per line, written as  Label: value' },
      { name: 'price', label: 'Price (₹)', type: 'number', help: 'Leave empty to show "Get a quote" on the website', side: true },
      { name: 'category_id', label: 'Category', type: 'select', optionsFrom: { path: '/categories', label: 'name' }, placeholder: '— No category —', side: true },
      { name: 'show_3d', label: '3D view on product page', type: 'select', options: [{ value: '1', label: 'Yes, show 3D view' }, { value: '0', label: 'No, photos only' }], default: '1', side: true, help: 'Choose No for products that have no matching 3D shape' },
      { name: 'model_3d', label: '3D shape', type: 'select', options: [{ value: 'plate', label: 'Plate (stack)' }, { value: 'compartment', label: 'Compartment plate' }, { value: 'clamshell', label: 'Clamshell box' }, { value: 'bowl', label: 'Round bowl' }, { value: 'dona', label: 'Dona square bowl' }, { value: 'cup', label: 'Paper cup (single wall)' }, { value: 'ripple', label: 'Ripple wall cup' }, { value: 'double', label: 'Double wall cup' }, { value: 'cutlery', label: 'Spoon, fork & knife' }, { value: 'other', label: 'Tray & knives' }], placeholder: '— Same as category —', side: true, help: 'Only used when 3D view is Yes' },
      { name: 'model_color', label: '3D model colour', type: 'select', options: [{ value: 'blue', label: 'Blue' }, { value: 'green', label: 'Green' }, { value: 'orange', label: 'Orange' }, { value: 'white', label: 'White' }, { value: 'kraft', label: 'Kraft brown' }], default: 'blue', side: true, help: 'Used by the 3D view on the product page' },
      status,
    ],
  },
  categories: {
    title: 'Category', plural: 'Categories', basePath: '/categories', search: 'Search categories...',
    columns: [
      { key: 'sort_order', label: 'Order' }, { key: 'name', label: 'Name' }, { key: 'model_3d', label: '3D object' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
    fields: [
      { name: 'name', label: 'Category name', required: true }, slug,
      { name: 'description', label: 'Description', type: 'textarea', rows: 3, help: 'Shown under the category name in the Products menu' },
      { name: 'highlights', label: 'Highlights', type: 'textarea', rows: 5, placeholder: 'Sizes: 6, 8, 10 inch\nPacks of 25, 50, 100', help: 'One point per line. Shown as a list on the home page 3D scroll scene.' },
      { name: 'model_3d', label: '3D object on home page', type: 'select', options: [{ value: 'plate', label: 'Plate (stack)' }, { value: 'compartment', label: 'Compartment plate' }, { value: 'clamshell', label: 'Clamshell box' }, { value: 'bowl', label: 'Round bowl' }, { value: 'dona', label: 'Dona square bowl' }, { value: 'cup', label: 'Paper cup (single wall)' }, { value: 'ripple', label: 'Ripple wall cup' }, { value: 'double', label: 'Double wall cup' }, { value: 'cutlery', label: 'Spoon, fork & knife' }, { value: 'other', label: 'Tray & knives' }], default: 'plate', side: true, help: 'The home page scroll scene uses the first active category of each group: plates, spoons & forks, bowls, cups.' },
      { name: 'sort_order', label: 'Order', type: 'number', default: 0, side: true, help: 'Smaller number comes first (Products menu and product filters).' },
      status,
    ],
  },
  blogs: {
    title: 'Blog post', plural: 'Blogs', basePath: '/blogs', search: 'Search blogs...',
    columns: [
      { key: 'image', label: '', type: 'image' }, { key: 'title', label: 'Title', truncate: 50 },
      { key: 'author', label: 'Author' }, { key: 'status', label: 'Status', type: 'status' }, { key: 'created_at', label: 'Created', type: 'date' },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true }, slug,
      { name: 'excerpt', label: 'Short excerpt', type: 'textarea', rows: 3 },
      { name: 'content', label: 'Content', type: 'textarea', rows: 14 },
      { name: 'author', label: 'Author' },
      status,
      { name: 'image', label: 'Cover image', type: 'image', folder: 'blogs', side: true },
    ],
  },
  testimonials: {
    title: 'Testimonial', plural: 'Testimonials', basePath: '/testimonials', search: 'Search testimonials...',
    columns: [
      { key: 'image', label: '', type: 'image', avatar: true }, { key: 'name', label: 'Name' }, { key: 'designation', label: 'Designation' },
      { key: 'message', label: 'Message', truncate: 50 }, { key: 'rating', label: 'Rating' }, { key: 'status', label: 'Status', type: 'status' },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true }, { name: 'designation', label: 'Designation' },
      { name: 'message', label: 'Message', type: 'textarea', rows: 5, required: true },
      { name: 'rating', label: 'Rating (1-5)', type: 'number', default: 5, min: 1, max: 5 },
      status,
      { name: 'image', label: 'Photo', type: 'image', folder: 'general', side: true },
    ],
  },
  team: {
    title: 'Team member', plural: 'Team', basePath: '/team', search: 'Search team...',
    columns: [
      { key: 'image', label: '', type: 'image', avatar: true }, { key: 'name', label: 'Name' }, { key: 'designation', label: 'Designation' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true }, { name: 'designation', label: 'Designation' },
      { name: 'bio', label: 'Short bio', type: 'textarea', rows: 4 }, { name: 'linkedin', label: 'LinkedIn URL' },
      status,
      { name: 'image', label: 'Photo', type: 'image', folder: 'team', side: true },
    ],
  },
  menus: {
    title: 'Menu item', plural: 'Menus', basePath: '/menus', search: 'Search menus...',
    columns: [
      { key: 'title', label: 'Title' }, { key: 'url', label: 'Link' }, { key: 'position', label: 'Position' },
      { key: 'sort_order', label: 'Order' }, { key: 'status', label: 'Status', type: 'status' },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true }, { name: 'url', label: 'Link (e.g. /about)', required: true },
      { name: 'position', label: 'Position', type: 'select', options: [{ value: 'header', label: 'Header' }, { value: 'footer', label: 'Footer' }], default: 'header', side: true },
      { name: 'sort_order', label: 'Order', type: 'number', default: 0, side: true },
      status,
    ],
  },
  contacts: {
    title: 'Contact', plural: 'Contact Messages', basePath: '/contacts', search: 'Search by name, email or subject...',
    noCreate: true, noEdit: true, viewable: true,
    columns: [
      { key: 'is_read', label: 'State', type: 'read' }, { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' },
      { key: 'subject', label: 'Subject', truncate: 40 }, { key: 'created_at', label: 'Received', type: 'date' },
    ],
    fields: [],
  },
};

export const settingsForms = {
  theme: {
    title: 'Theme & Fonts',
    description: 'Choose each colour once. The whole website and this admin panel follow it. Changes show here instantly; click Save to publish them.',
    layout: 'colors',
    fields: [
      { type: 'heading', label: 'Brand colours' },
      { name: 'theme_blue', label: 'Colour 1 (blue)', type: 'color' },
      { name: 'theme_green', label: 'Colour 2 (green)', type: 'color' },
      { name: 'theme_orange', label: 'Colour 3 (orange)', type: 'color' },
      { type: 'heading', label: 'Background & text' },
      { name: 'theme_bg', label: 'Website background', type: 'color' },
      { name: 'theme_paper', label: 'Cards, menu bar & footer background', type: 'color' },
      { name: 'theme_char', label: 'Main text colour', type: 'color' },
      { name: 'theme_muted', label: 'Secondary text colour', type: 'color' },
      { name: 'theme_ink', label: 'Dark accent (admin panel & overlays)', type: 'color' },
      { name: 'theme_forest', label: 'Deep green (website footer, phone menu, dark sections)', type: 'color' },
      { type: 'heading', label: 'Fonts (any Google Font name)' },
      { name: 'theme_font_heading', label: 'Heading font', suggestions: FONT_SUGGESTIONS, help: 'Example: Orbitron, Sora, Space Grotesk' },
      { name: 'theme_font_body', label: 'Body font', suggestions: FONT_SUGGESTIONS, help: 'Example: Inter, DM Sans, Manrope' },
      { type: 'heading', label: 'Corners' },
      { name: 'theme_radius', label: 'Card corner radius (0 = square corners)', type: 'range', min: 0, max: 40 },
      { name: 'theme_radius_btn', label: 'Button corner radius (0 = square, 99 = fully round)', type: 'range', min: 0, max: 99 },
      { name: 'theme_radius_wa', label: 'WhatsApp floating button radius (0 = square, 99 = fully round)', type: 'range', min: 0, max: 99 },
    ],
  },
  home: {
    title: 'Home Page', description: 'Every text of the home page and the About page. Each field shows the text that is live on the website now; clear a field and save to go back to the default text. The plates, spoons, bowls and cups buttons open the category that uses the same 3D object (Categories).',
    fields: [
      { type: 'heading', label: 'Hero' },
      { name: 'hero_title', label: 'Main heading' },
      { name: 'hero_subtitle', label: 'Sub heading' },
      { name: 'hero_cta_text', label: 'Button text' },
      { name: 'home_view_all_text', label: '"View all products" button text' },
      { type: 'heading', label: 'Scroll story - about scene' },
      { name: 'scene_about_title', label: 'Heading' },
      { name: 'about_text_1', label: 'Text (also the intro on the About page)', type: 'textarea', rows: 3 },
      { name: 'about_badges', label: 'Badges (comma separated, also on the About page)', help: 'Example: FSC Certified, BPA Free, 100% Compostable' },
      { type: 'heading', label: 'Scroll story - plates scene' },
      { name: 'scene_plates_title', label: 'Heading' }, { name: 'scene_plates_text', label: 'Text', type: 'textarea', rows: 2 }, { name: 'scene_plates_word', label: 'Big background word' },
      { type: 'heading', label: 'Scroll story - spoons & forks scene' },
      { name: 'scene_cutlery_title', label: 'Heading' }, { name: 'scene_cutlery_text', label: 'Text', type: 'textarea', rows: 2 }, { name: 'scene_cutlery_word', label: 'Big background word' },
      { type: 'heading', label: 'Scroll story - bowls scene' },
      { name: 'scene_bowls_title', label: 'Heading' }, { name: 'scene_bowls_text', label: 'Text', type: 'textarea', rows: 2 }, { name: 'scene_bowls_word', label: 'Big background word' },
      { type: 'heading', label: 'Scroll story - cups scene' },
      { name: 'scene_cups_title', label: 'Heading' }, { name: 'scene_cups_text', label: 'Text', type: 'textarea', rows: 2 }, { name: 'scene_cups_word', label: 'Big background word' },
      { type: 'heading', label: 'Scroll story - why us scene' },
      { name: 'why_title', label: 'Heading' }, { name: 'scene_why_word', label: 'Big background word' },
      { name: 'why_1_title', label: 'Point 1 title' }, { name: 'why_1_text', label: 'Point 1 text' },
      { name: 'why_2_title', label: 'Point 2 title' }, { name: 'why_2_text', label: 'Point 2 text' },
      { name: 'why_3_title', label: 'Point 3 title' }, { name: 'why_3_text', label: 'Point 3 text' },
      { type: 'heading', label: 'Sub text under each product scene (one point per line; the category Highlights win when filled)' },
      { name: 'scene_plates_points', label: 'Plates points', type: 'textarea', rows: 3 },
      { name: 'scene_cutlery_points', label: 'Spoons & forks points', type: 'textarea', rows: 3 },
      { name: 'scene_bowls_points', label: 'Bowls points', type: 'textarea', rows: 3 },
      { name: 'scene_cups_points', label: 'Cups points', type: 'textarea', rows: 3 },
      { type: 'heading', label: '"Our reach" section (after the scroll story) - separate items with commas' },
      { name: 'trust_title', label: 'Heading' },
      { name: 'trust_text', label: 'Text', type: 'textarea', rows: 3 },
      { name: 'trust_items_1', label: 'Inner ring (businesses)', type: 'textarea', rows: 2 },
      { name: 'trust_items_2', label: 'Outer ring (places: hotels, hospitals ...)', type: 'textarea', rows: 2 },
      { type: 'heading', label: 'About us (About page)' },
      { name: 'about_us_tagline', label: 'Tagline' },
      { name: 'about_us_1', label: 'Paragraph 1', type: 'textarea', rows: 3 },
      { name: 'about_us_2', label: 'Paragraph 2', type: 'textarea', rows: 3 },
      { name: 'about_us_3', label: 'Paragraph 3', type: 'textarea', rows: 3 },
      { type: 'heading', label: 'Mission & vision' },
      { name: 'mission_text', label: 'Mission text', type: 'textarea', rows: 3 },
      { name: 'mission_points', label: 'We are committed to (one point per line)', type: 'textarea', rows: 5 },
      { name: 'vision_text_1', label: 'Vision paragraph 1', type: 'textarea', rows: 3 },
      { name: 'vision_text_2', label: 'Vision paragraph 2', type: 'textarea', rows: 3 },
      { type: 'heading', label: 'About page' },
      { name: 'about_heading', label: 'About page heading' },
      { name: 'about_text_2', label: 'Extra story paragraph (after About us paragraph 3)', type: 'textarea', rows: 3 },
      { type: 'heading', label: 'Numbers ("Our reach" section)' },
      { name: 'stat_1_value', label: 'Number 1' }, { name: 'stat_1_label', label: 'Label 1' },
      { name: 'stat_2_value', label: 'Number 2' }, { name: 'stat_2_label', label: 'Label 2' },
      { name: 'stat_3_value', label: 'Number 3' }, { name: 'stat_3_label', label: 'Label 3' },
      { name: 'stat_4_value', label: 'Number 4' }, { name: 'stat_4_label', label: 'Label 4' },
      { type: 'heading', label: 'Closing section (About page)' },
      { name: 'cta_heading', label: 'Heading' },
    ],
  },
  general: {
    title: 'General & Logo', description: 'Business name and logo shown across the website.',
    fields: [
      { name: 'site_name', label: 'Brand name' }, { name: 'company_name', label: 'Company name (shown in footer)' }, { name: 'marketed_by', label: 'Marketed by (footer)' }, { name: 'website_url', label: 'Website (footer), e.g. www.spoonly.in' },
      { name: 'site_tagline', label: 'Tagline' },
      { name: 'footer_text', label: 'Footer text', type: 'textarea', rows: 3 },
      { name: 'logo', label: 'Logo (upload your PNG here)', type: 'image', folder: 'general' },
      { name: 'favicon', label: 'Favicon (small square icon)', type: 'image', folder: 'general' },
    ],
  },
  contact: {
    title: 'Contact Settings', description: 'Contact details shown on the website footer and contact page.',
    fields: [
      { name: 'contact_email', label: 'Email' }, { name: 'contact_phone', label: 'Phone' },
      { name: 'whatsapp_number', label: 'WhatsApp number (with country code, e.g. 919876543210)', help: 'Used by the WhatsApp Inquiry buttons' },
      { name: 'contact_address', label: 'Address', type: 'textarea', rows: 3 },
      { name: 'working_hours', label: 'Working hours' },
    ],
  },
  social: {
    title: 'Social Links', description: 'These icons show in the website footer (every page) and on the Contact page. Leave a field empty to hide that icon.',
    fields: [
      { name: 'instagram_url', label: 'Instagram URL', placeholder: 'https://www.instagram.com/yourpage' },
      { name: 'facebook_url', label: 'Facebook URL', placeholder: 'https://www.facebook.com/yourpage' },
      { name: 'pinterest_url', label: 'Pinterest URL', placeholder: 'https://www.pinterest.com/yourpage' },
      { name: 'linkedin_url', label: 'LinkedIn URL', placeholder: 'https://www.linkedin.com/company/yourpage' },
      { name: 'youtube_url', label: 'YouTube URL', placeholder: 'https://www.youtube.com/@yourchannel' },
      { name: 'twitter_url', label: 'Twitter / X URL', placeholder: 'https://x.com/yourpage' },
    ],
  },
  seo: {
    title: 'SEO Settings', description: 'The browser tab title and the Google description of the website.',
    fields: [
      { name: 'seo_title', label: 'Default meta title' },
      { name: 'seo_description', label: 'Default meta description', type: 'textarea', rows: 3 },
    ],
  },
};
