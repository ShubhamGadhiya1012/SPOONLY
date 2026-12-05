import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import productService from '../../services/productService';
import { TrustIcon } from '../sections/AboutSections';
import { getLenis } from '../../animations/smooth-scroll/LenisScroll';

const sv = { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true };
const SOCIAL_ICON = {
  Instagram: <svg {...sv}><path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21.9 8c-.1-1.6-.4-3-1.6-4.2S17.6 2.2 16 2.1C14.4 2 9.6 2 8 2.1 6.4 2.2 5 2.5 3.8 3.7S2.2 6.4 2.1 8C2 9.6 2 14.4 2.1 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4 0-8zm-2 9.7a3.3 3.3 0 0 1-1.9 1.9c-1.3.5-4.4.4-5.9.4s-4.6.1-5.9-.4a3.3 3.3 0 0 1-1.9-1.9c-.5-1.3-.4-4.4-.4-5.9s-.1-4.6.4-5.9A3.3 3.3 0 0 1 6.2 4c1.3-.5 4.4-.4 5.9-.4s4.6-.1 5.9.4a3.3 3.3 0 0 1 1.9 1.9c.5 1.3.4 4.4.4 5.9s.1 4.6-.4 5.9z" /></svg>,
  Facebook: <svg {...sv}><path d="M14 8.5V6.6c0-.9.2-1.4 1.6-1.4H17V2.2C16.6 2.1 15.6 2 14.5 2 12.1 2 10.6 3.4 10.6 6v2.5H8V12h2.6v10H14V12h2.7l.4-3.5H14z" /></svg>,
  Twitter: <svg {...sv}><path d="M17.8 3h3l-6.6 7.6L22 21h-6.1l-4.8-6.2L5.6 21h-3l7.1-8.1L2.2 3h6.2l4.3 5.7L17.8 3zm-1 16.2h1.7L7.3 4.7H5.5l11.3 14.5z" /></svg>,
  LinkedIn: <svg {...sv}><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3v-11zm6.5 0h3.8v1.5h.1c.5-1 1.8-1.9 3.7-1.9 4 0 4.7 2.6 4.7 6v5.4h-4v-4.8c0-1.2 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5v4.9h-4v-11z" /></svg>,
  YouTube: <svg {...sv}><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.8 31 31 0 0 0-.4-4.8zM9.8 15V9l5.8 3-5.8 3z" /></svg>,
};

// Big brand wordmark at the bottom: the letters rise in once when it comes into view.
function Wordmark({ text }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="ft-mark" ref={ref} aria-hidden="true">
      {[...String(text)].map((c, i) => <span key={i} style={{ '--i': i }}>{c}</span>)}
    </div>
  );
}

// Deep-green footer used on every page. On the home page the "Our reach" section above it already
// has the View products / Contact / WhatsApp buttons, so the footer starts straight with the link columns there (home prop).
export default function Footer({ home = false }) {
  const { siteName, logo, settings: s, headerMenu, footerMenu, waLink } = useSite();
  const [cats, setCats] = useState([]);
  useEffect(() => { productService.getCategories().then(setCats).catch(() => setCats([])); }, []);
  const toTop = () => { const l = getLenis(); if (l) l.scrollTo(0, { duration: 2.2 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const socials = [
    ['Instagram', s.instagram_url], ['Facebook', s.facebook_url], ['Twitter', s.twitter_url],
    ['LinkedIn', s.linkedin_url], ['YouTube', s.youtube_url],
  ].filter(([, url]) => url);
  const wa = waLink('Hi SPOONLY, I would like to enquire about your tableware.');
  const waExternal = /^https?:/.test(wa);
  const site = String(s.website_url || '').replace(/^https?:\/\//, '');
  const tel = s.contact_phone ? `tel:${String(s.contact_phone).replace(/\s/g, '')}` : '';

  return (
    <footer className={`footer ${home ? 'is-home' : ''}`}>
      {!home && <div className="ft-top">
        <div className="ft-wrap ft-cta">
          <div>
            <p className="ft-kicker">{s.about_us_tagline}</p>
            <h2>{s.site_tagline}.</h2>
          </div>
          <div className="ft-contact-card">
            {s.contact_phone && <a className="ft-bigphone" href={tel}>{s.contact_phone}</a>}
            {s.contact_email && <a className="ft-bigmail" href={`mailto:${s.contact_email}`}>{s.contact_email}</a>}
            <div className="ft-cta-btns">
              {waExternal
                ? <a className="btn btn-wa" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp enquiry</a>
                : <Link className="btn btn-wa" to={wa}>Enquire now</Link>}
              <Link className="btn btn-light" to="/contact">Send a message</Link>
            </div>
          </div>
        </div>
      </div>}

      <div className="ft-wrap ft-grid">
        <div className="ft-brand">
          <Link to="/" className="footer-logo" aria-label={`${siteName} home`}><img src={logo} alt={siteName} /></Link>
          <p>{s.footer_text}</p>
          {socials.length > 0 && (
            <div className="ft-social">{socials.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" aria-label={n} title={n}>{SOCIAL_ICON[n]}</a>)}</div>
          )}
        </div>

        <div>
          <h4>Explore</h4>
          <ul>{headerMenu.map((m) => <li key={m.url}><Link to={m.url}>{m.title}</Link></li>)}</ul>
        </div>

        <div>
          <h4>Products</h4>
          <ul>
            {cats.slice(0, 7).map((c) => <li key={c.id}><Link to={`/products?category=${c.slug}`}>{c.name}</Link></li>)}
            {cats.length === 0 && <li><Link to="/products">All products</Link></li>}
          </ul>
        </div>

        <div>
          <h4>Visit us</h4>
          <ul>
            {s.contact_address && <li className="ft-addr">{s.contact_address}</li>}
            {site && <li><a href={`https://${site}`} target="_blank" rel="noopener noreferrer">{site}</a></li>}
            {s.working_hours && <li>{s.working_hours}</li>}
          </ul>
          {tel && <a className="ft-mini-call" href={tel}>{s.contact_phone}</a>}
        </div>
      </div>

      <div className="ft-wrap">
        <ul className="ft-trustbar">
          {Object.keys(TrustIcon).map((k) => <li key={k}><span className="ti">{TrustIcon[k]}</span>{k}</li>)}
        </ul>
      </div>

      <Wordmark text={String(siteName).toUpperCase()} />

      <div className="ft-wrap ft-bottom">
        <span>© {new Date().getFullYear()} {siteName}. All rights reserved.</span>
        <span>Marketed by {s.marketed_by || s.company_name}</span>
        <span className="ft-legal">{footerMenu.map((m) => <Link key={m.url} to={m.url}>{m.title}</Link>)}</span>
        <button type="button" className="ft-top-btn" onClick={toTop} aria-label="Back to top">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
        </button>
      </div>
    </footer>
  );
}
