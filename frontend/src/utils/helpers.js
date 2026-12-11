import { API_ORIGIN } from './constants';

export const assetUrl = (path) => {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const formatPrice = (v) =>
  v === null || v === undefined || v === ''
    ? ''
    : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(v);

export const formatDate = (v) =>
  v ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

export const initials = (text = '') => text.trim().charAt(0).toUpperCase();

// "a\nb\nc" -> ['a','b','c']
export const toLines = (text = '') => String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

// "Size: 8 inch\nPacks: 25" -> [{label:'Size', value:'8 inch'}, ...]
export const parseSpecs = (text = '') =>
  toLines(text).map((line) => {
    const i = line.indexOf(':');
    return i > 0 ? { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() } : { label: '', value: line };
  });

// the two offices (Admin -> Settings -> Contact). Office 2 shows only when it has an address.
export const getOffices = (s = {}) => [
  { key: 'o1', label: s.office1_label || 'India', address: s.contact_address, phone: s.contact_phone, email: s.contact_email, website: s.office1_website, hours: s.working_hours },
  { key: 'o2', label: s.office2_label || 'USA', address: s.office2_address, phone: s.office2_phone, email: s.office2_email, website: s.office2_website },
].filter((o) => o.address || o.phone || o.email);
// "www.site.com" -> "https://www.site.com"
export const webHref = (u = '') => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
export const webText = (u = '') => String(u).replace(/^https?:\/\//i, '').replace(/\/$/, '');
// a 10 digit Indian number without country code gets +91, so the link works from any phone
export const telHref = (n = '') => {
  const d = String(n).replace(/[^\d+]/g, '');
  return `tel:${/^\d{10}$/.test(d) ? `+91${d}` : d}`;
};

// all photos of a product, cover first
export const productImages = (p) => {
  const list = Array.isArray(p?.images) && p.images.length ? p.images : p?.image ? [p.image] : [];
  return list.map(assetUrl);
};

export const waNumber = (n) => String(n || '').replace(/\D/g, '');
