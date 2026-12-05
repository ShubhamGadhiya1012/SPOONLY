import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import settingsService from '../services/settingsService';
import { DEFAULT_FOOTER_LINKS, DEFAULT_HEADER_LINKS, SITE_DEFAULTS } from '../utils/constants';
import { assetUrl, waNumber } from '../utils/helpers';
import { applyTheme } from '../utils/theme';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [raw, setRaw] = useState({});
  const [menus, setMenus] = useState([]);

  useEffect(() => {
    settingsService.getSettings().then((s) => { setRaw(s || {}); applyTheme(s || {}); }).catch(() => {});
    settingsService.getMenus().then(setMenus).catch(() => {});
  }, []);

  // default SEO tags + favicon from the admin settings
  useEffect(() => {
    if (raw.seo_title) document.title = raw.seo_title;
    if (raw.seo_description) document.querySelector('meta[name="description"]')?.setAttribute('content', raw.seo_description);
    if (raw.favicon) {
      let link = document.querySelector('link[rel="icon"]');
      if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
      link.href = assetUrl(raw.favicon);
    }
  }, [raw]);

  const value = useMemo(() => {
    // every text falls back to a default when the admin field is empty
    const settings = { ...SITE_DEFAULTS };
    Object.entries(raw).forEach(([k, v]) => { if (v !== null && v !== undefined && String(v).trim() !== '') settings[k] = v; });
    const header = menus.filter((m) => m.position === 'header');
    const footer = menus.filter((m) => m.position === 'footer');
    const wa = waNumber(settings.whatsapp_number);
    return {
      settings,
      siteName: settings.site_name,
      logo: settings.logo ? assetUrl(settings.logo) : '/logo.png',
      headerMenu: header.length ? header : DEFAULT_HEADER_LINKS,
      footerMenu: footer.length ? footer : DEFAULT_FOOTER_LINKS,
      hasWhatsApp: Boolean(wa),
      // WhatsApp link with a ready message. Without a number it goes to the contact page.
      waLink: (text = 'Hi SPOONLY') => (wa ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}` : '/contact'),
    };
  }, [raw, menus]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
