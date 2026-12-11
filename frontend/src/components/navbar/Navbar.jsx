import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { getLenis } from '../../animations/smooth-scroll/LenisScroll';
import productService from '../../services/productService';
import { assetUrl } from '../../utils/helpers';

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
const Chevron = () => <svg viewBox="0 0 24 24" width="14" height="14" {...S} aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
const Arrow = () => <svg viewBox="0 0 24 24" width="16" height="16" {...S} aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const DownloadIcon = () => <svg viewBox="0 0 24 24" width="16" height="16" {...S} aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>;
const PhoneIcon = () => <svg viewBox="0 0 24 24" width="16" height="16" {...S} aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>;
const MailIcon = () => <svg viewBox="0 0 24 24" width="16" height="16" {...S} aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
let catCache = null;

// One navbar for every page.
// Desktop (> 900px): compact full-width bar: logo | links (Products has a category dropdown) | Get Catalogue | Get a quote
// Phone / tablet (<= 900px): logo + "Menu" button; the dark-green menu opens full screen.
// "Get Catalogue" downloads the PDF uploaded in Admin -> Settings -> General & Logo -> Catalogue.
export default function Navbar() {
  const { siteName, logo, headerMenu, settings } = useSite();
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [cats, setCats] = useState(catCache || []);
  const location = useLocation();
  const dropT = useRef(0);

  useEffect(() => {
    if (catCache) return;
    productService.getCategories().then((c) => { catCache = c || []; setCats(catCache); }).catch(() => {});
  }, []);

  // close menus on page change
  useEffect(() => { setOpen(false); setDrop(false); }, [location.pathname, location.search]);

  // close the phone menu when the screen becomes wide
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 901px)');
    const onChange = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // lock page scroll while the phone menu is open, close on Escape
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

  const showDrop = () => { clearTimeout(dropT.current); setDrop(true); };
  const hideDrop = () => { clearTimeout(dropT.current); dropT.current = setTimeout(() => setDrop(false), 120); };
  const close = () => setOpen(false);

  const phone = settings.contact_phone;
  const email = settings.contact_email;
  const tel = phone ? `tel:${String(phone).replace(/[^+\d]/g, '')}` : '';
  const catalogLabel = settings.catalog_label || 'Get Catalogue';
  const fileName = `${String(siteName || 'Catalogue').replace(/[^\w -]/g, '')} Catalogue.pdf`;
  const catalog = settings.catalog_pdf ? `${assetUrl(settings.catalog_pdf)}?download=1&name=${encodeURIComponent(fileName)}` : '';
  const tab = open ? 0 : -1;

  return (
    <>
      <header className="sx-nav">
        <div className="sx-nav-in">
          <Link to="/" className="sx-logo" aria-label={`${siteName} home`}>
            <img src={logo} alt={siteName} />
          </Link>

          <nav className="sx-links" aria-label="Main">
            {headerMenu.map((m) => {
              const hasDrop = m.url === '/products' && cats.length > 0;
              if (!hasDrop) {
                return <NavLink key={m.url} to={m.url} end={m.url === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>{m.title}</NavLink>;
              }
              return (
                <div key={m.url} className={`sx-dd ${drop ? 'open' : ''}`} onMouseEnter={showDrop} onMouseLeave={hideDrop} onFocus={showDrop} onBlur={hideDrop}>
                  <NavLink to={m.url} className={({ isActive }) => (isActive ? 'active' : '')} aria-haspopup="true" aria-expanded={drop}>
                    {m.title} <Chevron />
                  </NavLink>
                  <div className="sx-dd-menu" role="menu">
                    {cats.map((c) => (
                      <Link key={c.id} role="menuitem" to={`/products?category=${c.slug}`}>{c.name}</Link>
                    ))}
                    <Link role="menuitem" to="/products" className="sx-dd-all">View all products</Link>
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="sx-actions">
            {catalog && <a className="sx-btn sx-btn-line" href={catalog} download={fileName}><DownloadIcon />{catalogLabel}</a>}
            <Link className="sx-btn" to="/contact">Get a quote</Link>
          </div>

          <button type="button" className="sx-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="sx-drawer">
            <span className="sx-menu-txt">Menu</span>
            <span className="sx-burger"><i /><i /></span>
          </button>
        </div>
      </header>

      {/* phone / tablet menu: opens full screen */}
      <div id="sx-drawer" className={`sx-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <aside className="sx-panel" role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent>
          <div className="sx-p-head">
            <Link to="/" className="sx-p-logo" onClick={close} tabIndex={tab}>
              <img src={logo} alt={siteName} />
            </Link>
            <button type="button" className="sx-close" onClick={close} aria-label="Close menu" tabIndex={tab}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>

          <nav className="sx-p-links" aria-label="Mobile">
            {headerMenu.map((m, i) => (
              <NavLink key={m.url} to={m.url} end={m.url === '/'} style={{ '--i': i }} tabIndex={tab} className={({ isActive }) => `sx-p-link ${isActive ? 'active' : ''}`}>
                <span>{m.title}</span>
                <Arrow />
              </NavLink>
            ))}
          </nav>

          <div className="sx-p-foot" style={{ '--i': headerMenu.length }}>
            {catalog && <a href={catalog} download={fileName} className="sx-p-btn sx-p-btn-line" tabIndex={tab}><DownloadIcon />{catalogLabel}</a>}
            <Link to="/contact" className="sx-p-btn" tabIndex={tab}>Get a quote <Arrow /></Link>
            {(phone || email) && (
              <div className="sx-p-contact">
                {phone && <a href={tel} aria-label={`Call ${phone}`} tabIndex={tab}><PhoneIcon />Call</a>}
                {email && <a href={`mailto:${email}`} aria-label={`Email ${email}`} tabIndex={tab}><MailIcon />Email</a>}
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
