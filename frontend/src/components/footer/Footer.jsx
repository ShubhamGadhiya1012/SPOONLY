import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import productService from '../../services/productService';
import { TrustIcon } from '../sections/AboutSections';
import { getLenis } from '../../animations/smooth-scroll/LenisScroll';
import { getOffices, telHref, webHref, webText } from '../../utils/helpers';
import SocialLinks, { activeSocials } from '../common/SocialLinks';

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
// small line icons for the office details
const fi = { viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const FI = {
  pin: <svg {...fi}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
  phone: <svg {...fi}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>,
  mail: <svg {...fi}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>,
  web: <svg {...fi}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></svg>,
  clock: <svg {...fi}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
};

export default function Footer({ home = false }) {
  const { siteName, logo, settings: s, headerMenu, footerMenu, waLink } = useSite();
  const [cats, setCats] = useState([]);
  useEffect(() => { productService.getCategories().then(setCats).catch(() => setCats([])); }, []);
  const toTop = () => { const l = getLenis(); if (l) l.scrollTo(0, { duration: 2.2 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const wa = waLink('Hi SPOONLY, I would like to enquire about your tableware.');
  const waExternal = /^https?:/.test(wa);
  const offices = getOffices(s);

  return (
    <footer className={`footer ${home ? 'is-home' : ''}`}>
      {!home && <div className="ft-top">
        <div className="ft-wrap ft-cta">
          <div>
            <p className="ft-kicker">{s.about_us_tagline}</p>
            <h2>{s.site_tagline}.</h2>
          </div>
          <div className="ft-contact-card">
            <div className="ft-offices-cta">
              {offices.map((o) => (
                <div key={o.key}>
                  <span className="ft-oc-label">{o.label}</span>
                  {o.phone && <a className="ft-bigphone" href={telHref(o.phone)}>{o.phone}</a>}
                  {o.email && <a className="ft-bigmail" href={`mailto:${o.email}`}>{o.email}</a>}
                </div>
              ))}
            </div>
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
          {/* Admin -> Settings -> Social Links (only the filled ones show) */}
          {activeSocials(s).length > 0 && (
            <div className="ft-follow">
              <span>Follow us</span>
              <SocialLinks settings={s} className="ft-social" />
            </div>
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
          <h4>Our offices</h4>
          <div className="ft-offices">
            {offices.map((o) => (
              <div className="ft-office" key={o.key}>
                <span className="ft-oc-label">{o.label}</span>
                {o.address && <p className="ft-row ft-addr"><i>{FI.pin}</i><span>{o.address}</span></p>}
                {o.phone && <a className="ft-row" href={telHref(o.phone)} aria-label={`Call ${o.phone}`}><i>{FI.phone}</i><span>{o.phone}</span></a>}
                {o.email && <a className="ft-row" href={`mailto:${o.email}`} aria-label={`Email ${o.email}`}><i>{FI.mail}</i><span>{o.email}</span></a>}
                {o.website && <a className="ft-row" href={webHref(o.website)} target="_blank" rel="noopener noreferrer" aria-label={`Website ${webText(o.website)}`}><i>{FI.web}</i><span>{webText(o.website)}</span></a>}
                {o.hours && <p className="ft-row"><i>{FI.clock}</i><span>{o.hours}</span></p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="ft-wrap">
        <ul className="ft-trustbar">
          {Object.keys(TrustIcon).map((k) => <li key={k}><span className="ti">{TrustIcon[k]}</span>{k}</li>)}
        </ul>
      </div>

      <Wordmark text={String(siteName).toUpperCase()} />

      <div className="ft-wrap ft-bottom">
        <button type="button" className="ft-top-btn" onClick={toTop} aria-label="Back to top">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
        </button>
        <span>© {new Date().getFullYear()} {siteName}. All rights reserved.</span>
        <span>Marketed by {s.marketed_by || s.company_name}</span>
        <span className="ft-legal">{footerMenu.map((m) => <Link key={m.url} to={m.url}>{m.title}</Link>)}</span>
      </div>
    </footer>
  );
}
