// One place that applies the colours, fonts and radius chosen in Admin -> Settings -> Theme & Fonts
import { API_URL } from './constants';

export const THEME_DEFAULTS = {
  theme_blue: '#17A8CE',
  theme_green: '#9BBA33',
  theme_orange: '#F28B30',
  theme_ink: '#07090D',
  theme_forest: '#0F3D24',
  theme_bg: '#DDF1F8',
  theme_paper: '#FFFFFF',
  theme_char: '#2B2F33',
  theme_muted: '#555E68',
  theme_font_heading: 'Outfit',
  theme_font_body: 'Inter',
  theme_radius: '0',
  theme_radius_btn: '0',
  theme_radius_wa: '99',
};

const CACHE_KEY = 'spoonly_theme';
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const luminance = (hex) => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// text colour that stays readable on top of a brand colour
export const onColor = (hex) => {
  const L = luminance(hex);
  const white = 1.05 / (L + 0.05);
  return white >= 2.5 || white > (L + 0.05) / 0.05 ? '#ffffff' : '#0b0f14';
};

const clean = (settings = {}) => {
  const t = { ...THEME_DEFAULTS };
  Object.keys(THEME_DEFAULTS).forEach((k) => {
    const v = settings[k];
    if (v === undefined || v === null || String(v).trim() === '') return;
    if (k.startsWith('theme_font')) t[k] = String(v).trim();
    else if (k === 'theme_radius_btn' || k === 'theme_radius_wa') t[k] = String(Math.max(0, Math.min(99, parseInt(v, 10) || 0)));
    else if (k === 'theme_radius') t[k] = String(Math.max(0, Math.min(40, parseInt(v, 10) || 0)));
    else if (HEX.test(String(v).trim())) t[k] = String(v).trim();
  });
  return t;
};

const loadFonts = (names) => {
  const list = [...new Set(names.filter(Boolean))].filter((n) => n !== 'system-ui');
  if (!list.length) return;
  // css API v1 ignores weights a font does not have, so any Google Font name works
  const href = `https://fonts.googleapis.com/css?family=${list.map((n) => `${encodeURIComponent(n).replace(/%20/g, '+')}:400,500,600,700,800`).join('%7C')}&display=swap`;
  let link = document.getElementById('theme-fonts');
  if (!link) {
    link = document.createElement('link');
    link.id = 'theme-fonts';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.getAttribute('href') !== href) link.setAttribute('href', href);
};

export function applyTheme(settings = {}, { cache = true } = {}) {
  const t = clean(settings);
  const root = document.documentElement.style;
  root.setProperty('--blue', t.theme_blue);
  root.setProperty('--green', t.theme_green);
  root.setProperty('--orange', t.theme_orange);
  root.setProperty('--ink', t.theme_ink);
  root.setProperty('--forest', t.theme_forest);
  root.setProperty('--bg', t.theme_bg);
  root.setProperty('--muted', t.theme_muted);
  root.setProperty('--paper', t.theme_paper);
  root.setProperty('--char', t.theme_char);
  root.setProperty('--on-blue', onColor(t.theme_blue));
  root.setProperty('--on-green', onColor(t.theme_green));
  root.setProperty('--on-orange', onColor(t.theme_orange));
  root.setProperty('--radius', `${t.theme_radius}px`);
  root.setProperty('--radius-btn', `${t.theme_radius_btn}px`);
  root.setProperty('--radius-wa', `${t.theme_radius_wa}px`);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.theme_bg);
  root.setProperty('--font-display', `'${t.theme_font_heading}', system-ui, -apple-system, 'Segoe UI', sans-serif`);
  root.setProperty('--font-body', `'${t.theme_font_body}', system-ui, -apple-system, 'Segoe UI', sans-serif`);
  loadFonts([t.theme_font_heading, t.theme_font_body]);
  if (cache) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(t)); } catch (e) { /* ignore */ }
  }
  return t;
}

// call once before React renders: cached theme first (no flash), then fresh settings from the API
export function initTheme() {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    applyTheme(cached || {}, { cache: false });
  } catch (e) {
    applyTheme({}, { cache: false });
  }
  fetch(`${API_URL}/settings`)
    .then((r) => r.json())
    .then((j) => {
      if (j?.data) {
        applyTheme(j.data);
        try { localStorage.setItem('spoonly_logo', j.data.logo || ''); } catch (e) { /* ignore */ }
      }
    })
    .catch(() => {});
}

export const getCachedTheme = () => {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') || THEME_DEFAULTS; } catch (e) { return THEME_DEFAULTS; }
};
