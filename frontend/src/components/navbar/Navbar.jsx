import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { getLenis } from '../../animations/smooth-scroll/LenisScroll';
import productService from '../../services/productService';
import { assetUrl } from '../../utils/helpers';

// line icons for the Products mega menu, one per 3D object type of a category (Admin -> Categories)
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
const CAT_ICONS = {
  plate: <><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="7.5" /></>,
  compartment: <><circle cx="16" cy="16" r="12" /><path d="M5.5 18.5c6.5-2.2 14.5-2.2 21 0M13 17.6 9.2 6.6M19 17.6l3.8-11" /></>,
  clamshell: <><path d="M5 17h22l-2 9H7z" /><path d="M5 17 8 7h16l3 10" /><path d="M14 22h4" /></>,
  bowl: <><path d="M4 13h24c0 7-5.4 12-12 12S4 20 4 13Z" /><path d="M2.5 13h27" /></>,
  dona: <><path d="M5 11h22l-2.5 14h-17z" /><path d="M3.5 11h25" /></>,
  cup: <><path d="M8 6h16l-2.2 21H10.2z" /><path d="M7 6h18" /></>,
  ripple: <><path d="M8 6h16l-2.2 21H10.2z" /><path d="M12 9v15M16 9v15M20 9v15" /></>,
  double: <><path d="M8 6h16l-2.2 21H10.2z" /><path d="M9 11h14M10.3 22h11.4" /></>,
  cutlery: <><path d="M10 4v8a3 3 0 0 0 3 3v13M16 4v8a3 3 0 0 1-3 3M13 4v7" /><path d="M22 28V4c-2.5 2-3.5 6-3.5 9.5 0 2 1.2 3.2 3.5 3.5" /></>,
  other: <><rect x="5" y="9" width="22" height="16" rx="1.5" /><path d="M5 14h22M13 9v5M19 9v5" /></>,
};
const CatIcon = ({ kind }) => <svg viewBox="0 0 32 32" width="26" height="26" {...P} aria-hidden="true">{CAT_ICONS[kind] || CAT_ICONS.other}</svg>;
const Chevron = () => <svg viewBox="0 0 24 24" width="14" height="14" {...P} strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
let catCache = null;

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
);
const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
);

// catalogue PDF from Admin -> General & Logo (falls back to the brochure bundled in /public).
// Uploaded files live on the API server: ?download=1 makes it send the file as a download.
const CAT_FILE = 'Spoonly-Catalogue.pdf';
const catalogHref = (url) => {
  if (!url) return '';
  if (String(url).startsWith('/uploads/')) return `${assetUrl(url)}?download=1&name=${CAT_FILE}`;
  return url;
};

const MailIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
);

// One navbar for every page.
// Desktop (> 900px): slim white bar: logo | links | Catalogue + Get a quote. Hides on scroll-down, back on scroll-up.
// Phone / tablet (<= 900px): logo + catalogue icon + "Menu" button.
//   The menu opens as a small floating dark-green card (size can be changed in navbar.css).
export default function Navbar() {
  const { siteName, logo, headerMenu, settings } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const lastY = useRef(0);
  const linksRef = useRef(null);
  const indRef = useRef(null);
  const [cats, setCats] = useState(catCache || []);
  const [mega, setMega] = useState(false);
  const megaT = useRef(0);
  const openMega = () => { clearTimeout(megaT.current); setMega(true); };
  const closeMega = () => { clearTimeout(megaT.current); megaT.current = setTimeout(() => setMega(false), 160); };

  useEffect(() => {
    if (catCache) return;
    productService.getCategories().then((c) => { catCache = c || []; setCats(catCache); }).catch(() => {});
  }, []);
  useEffect(() => { setMega(false); }, [location.pathname, location.search]);

  // sliding indicator under the links: follows the mouse, rests under the active page
  const moveInd = useCallback((el) => {
    const ind = indRef.current; const box = linksRef.current;
    if (!ind || !box) return;
    const t = el || box.querySelector('a.active');
    if (!t) { ind.style.opacity = '0'; return; }
    const a = t.getBoundingClientRect(); const b = box.getBoundingClientRect();
    ind.style.opacity = '1';
    ind.style.transform = `translateX(${a.left - b.left}px)`;
    ind.style.width = `${a.width}px`;
  }, []);
  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => moveInd());
    const onR = () => moveInd();
    window.addEventListener('resize', onR);
    document.fonts?.ready?.then(() => moveInd());
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', onR); };
  }, [location.pathname, headerMenu, moveInd]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);

      // hide while scrolling down, show again when scrolling up
      if (y > 220 && y > lastY.current + 6) setHidden(true);
      else if (y < lastY.current - 6 || y < 120) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // close the drawer on page change
  useEffect(() => { setOpen(false); setHidden(false); }, [location.pathname]);

  // close drawer if the screen becomes big (rotate / resize)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 901px)');
    const onChange = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // lock page scroll (and smooth scroll) while the drawer is open, close on Escape
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    getLenis()?.stop();
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      getLenis()?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const phone = settings.contact_phone;
  const email = settings.contact_email;
  const catHref = catalogHref(settings.catalog_pdf);
  const catLabel = settings.catalog_label || 'Catalogue';
  const catProps = { href: catHref, download: CAT_FILE, target: '_blank', rel: 'noopener noreferrer' };

  return (
    <>
      <header className={`sx-nav ${scrolled ? 'is-scrolled' : ''} ${hidden && !open ? 'is-hidden' : ''}`}>
        <div className="sx-nav-in">
          <Link to="/" className="sx-logo" aria-label={`${siteName} home`}>
            <img src={logo} alt={siteName} />
          </Link>

          <nav className="sx-links" aria-label="Main" ref={linksRef} onMouseLeave={() => moveInd()}>
            {headerMenu.map((m, i) => {
              const isProducts = m.url === '/products' && cats.length > 0;
              return (
                <NavLink
                  key={m.url} to={m.url} end={m.url === '/'} style={{ '--i': i }}
                  onMouseEnter={(e) => { moveInd(e.currentTarget); if (isProducts) openMega(); else closeMega(); }}
                  onMouseLeave={isProducts ? closeMega : undefined}
                  onFocus={(e) => { moveInd(e.currentTarget); if (isProducts) openMega(); }}
                  aria-haspopup={isProducts ? 'true' : undefined} aria-expanded={isProducts ? mega : undefined}
                  className={({ isActive }) => `${isActive ? 'active' : ''} ${isProducts && mega ? 'is-open' : ''}`}
                >
                  <span>{m.title}</span>{isProducts && <Chevron />}
                </NavLink>
              );
            })}
            <span className="sx-ind" ref={indRef} aria-hidden="true" />
          </nav>

          <div className="sx-actions">
            {catHref && (
              <a className="sx-cat" {...catProps} aria-label={`Download ${catLabel} (PDF)`}>
                <span className="sx-cat-ic"><DownloadIcon /></span>
                <span className="sx-cat-txt">{catLabel}</span>
              </a>
            )}
            <Link className="sx-cta" to="/contact"><span>Get a quote</span><Arrow /></Link>
          </div>

          {catHref && (
            <a className="sx-m-cat" {...catProps} aria-label={`Download ${catLabel} (PDF)`}><DownloadIcon /></a>
          )}

          <button type="button" className="sx-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="sx-drawer">
            <span className="sx-menu-txt">Menu</span>
            <span className="sx-burger"><i /><i /></span>
          </button>
        </div>

        {/* Products menu (desktop): compact list, icon + name only */}
        {cats.length > 0 && (
          <div className={`sx-mega ${mega ? 'open' : ''}`} onMouseEnter={openMega} onMouseLeave={closeMega} aria-hidden={!mega}>
            <div className="sx-mega-in">
              <div className="sx-mega-cats">
                <div className="sx-mega-head">
                  <span>Our range<em>{String(Math.min(cats.length, 9)).padStart(2, '0')} categories</em></span>
                  <Link to="/products" tabIndex={mega ? 0 : -1}>View all products <Arrow /></Link>
                </div>
                <div className="sx-mega-grid">
                  {cats.slice(0, 9).map((c, i) => (
                    <Link key={c.id} to={`/products?category=${c.slug}`} className="sx-mega-item" style={{ '--i': i }} tabIndex={mega ? 0 : -1}>
                      <span className={`sx-mega-ic c${i % 3}`}><CatIcon kind={c.model_3d} /></span>
                      <span className="sx-mega-txt"><b>{c.name}</b></span>
                      <span className="sx-mega-arr" aria-hidden="true"><Arrow /></span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* kept outside the header so the blurred header cannot clip it */}
      <div id="sx-drawer" className={`sx-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <button type="button" className="sx-scrim" onClick={close} tabIndex={open ? 0 : -1} aria-label="Close menu" />
        <aside className="sx-panel" role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent>
          <div className="sx-p-head">
            <Link to="/" className="sx-p-logo" onClick={close} tabIndex={open ? 0 : -1}>
              <img src={logo} alt={siteName} />
            </Link>
            <button type="button" className="sx-close" onClick={close} aria-label="Close menu" tabIndex={open ? 0 : -1}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>

          <nav className="sx-p-links" aria-label="Mobile">
            {headerMenu.map((m, i) => (
              <NavLink key={m.url} to={m.url} end={m.url === '/'} style={{ '--i': i }} tabIndex={open ? 0 : -1} className={({ isActive }) => `sx-p-link ${isActive ? 'active' : ''}`}>
                <span>{m.title}</span>
                <Arrow />
              </NavLink>
            ))}
          </nav>

          <div className="sx-p-foot" style={{ '--i': headerMenu.length }}>
            <Link to="/contact" className="sx-p-btn" tabIndex={open ? 0 : -1}>Get a quote <Arrow /></Link>
            {catHref && (
              <a className="sx-p-btn sx-p-cat" {...catProps} tabIndex={open ? 0 : -1}><DownloadIcon /> Download {catLabel.toLowerCase()}</a>
            )}

            {(phone || email) && (
              <div className="sx-p-contact">
                {phone && <a href={`tel:${String(phone).replace(/[^+\d]/g, '')}`} aria-label={`Call ${phone}`} tabIndex={open ? 0 : -1}><PhoneIcon />Call</a>}
                {email && <a href={`mailto:${email}`} aria-label={`Email ${email}`} tabIndex={open ? 0 : -1}><MailIcon />Email</a>}
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}