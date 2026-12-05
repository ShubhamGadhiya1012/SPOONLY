import { API_ORIGIN } from './constants';

// "/uploads/x.jpg" -> "http://localhost:5000/uploads/x.jpg"
export const assetUrl = (path) => {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatPrice = (value) => {
  if (value === null || value === undefined || value === '') return '-';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
};

export const truncate = (text = '', n = 60) => (text.length > n ? `${text.slice(0, n)}…` : text);

export const formatBytes = (bytes = 0) => {
  if (!bytes) return '-';
  const units = ['B', 'KB', 'MB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
};

// logo: the one uploaded in Settings -> General, otherwise the original file in /public/logo.png
export const getLogo = () => {
  try {
    const uploaded = localStorage.getItem('spoonly_logo');
    if (uploaded) return assetUrl(uploaded);
  } catch (e) { /* ignore */ }
  return '/logo.png';
};
