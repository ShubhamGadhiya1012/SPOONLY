import { useEffect, useRef, useState } from 'react';
import settingsService from '../../services/settingsService';
import { assetUrl } from '../../utils/helpers';

// Home page, above "Our reach": certificate logos from Admin -> Certifications.
// A certificate without a logo (or whose logo file is missing) is shown as a simple seal with its name.
// If the API cannot be reached, the first certificate is still shown (same as the database seed).
const FALLBACK = [{ id: 'iso', name: 'ISO 9001:2015', subtitle: 'Quality Management System' }];
let cache = null;

function Seal({ name, subtitle }) {
  const [top, ...rest] = String(name).trim().split(/\s+/);
  const bottom = rest.join(' ');
  const ring = `${(subtitle || 'Certified').toUpperCase()} • CERTIFIED • `;
  const id = `seal-${String(name).replace(/\W+/g, '')}`;
  return (
    <svg className="cert-seal" viewBox="0 0 120 120" role="img" aria-label={`${name} certified`}>
      <circle cx="60" cy="60" r="57" className="s-out" />
      <circle cx="60" cy="60" r="41" className="s-in" />
      <defs><path id={id} d="M60 60 m-49 0 a49 49 0 1 1 98 0 a49 49 0 1 1 -98 0" /></defs>
      <text className="s-ring"><textPath href={`#${id}`} textLength="300" lengthAdjust="spacingAndGlyphs">{ring}</textPath></text>
      <text x="60" y={bottom ? 60 : 66} className="s-top" textAnchor="middle">{top}</text>
      {bottom && <text x="60" y="76" className="s-bot" textAnchor="middle">{bottom}</text>}
    </svg>
  );
}

export default function CertificationsSection({ eyebrow = 'Certifications', title = 'Certified quality, every order.', text }) {
  const [items, setItems] = useState(cache || []);
  const [broken, setBroken] = useState({}); // a logo that fails to load falls back to the seal

  useEffect(() => {
    if (cache) return;
    settingsService.getCertifications()
      .then((r) => { cache = r || []; setItems(cache); })
      .catch(() => setItems(FALLBACK));
  }, []);

  // more certificates than fit in one row -> the row scrolls by itself (hover to pause)
  const wrap = useRef(null);
  const [fit, setFit] = useState(99);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setFit(Math.max(1, Math.floor((e.contentRect.width + 14) / 204))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);

  if (!items.length) return null;
  const scroll = items.length > fit;

  const card = (c, k, hidden) => (
    <li className="cert-card" key={k} aria-hidden={hidden || undefined}>
      <div className="cert-logo">
        {c.image && !broken[c.id]
          ? <img src={assetUrl(c.image)} alt={hidden ? '' : c.name} loading="lazy" onError={() => setBroken((b) => ({ ...b, [c.id]: true }))} />
          : <Seal name={c.name} subtitle={c.subtitle} />}
      </div>
      <div className="cert-txt">
        <b>{c.name}</b>
        {c.subtitle && <small>{c.subtitle}</small>}
      </div>
    </li>
  );

  return (
    <section className="cert" aria-label={eyebrow}>
      <div className="cert-in">
        <div className="cert-copy">
          <span className="cert-eyebrow">{eyebrow}</span>
          <h3>{title}</h3>
          {text && <p>{text}</p>}
        </div>
        <div className="cert-wrap" ref={wrap}>
          {scroll ? (
            <div className="cert-marquee">
              <ul className="cert-track" style={{ '--dur': `${items.length * 4.5}s` }}>
                {items.map((c) => card(c, c.id))}
                {items.map((c) => card(c, `d${c.id}`, true))}
              </ul>
            </div>
          ) : (
            <ul className="cert-list">{items.map((c) => card(c, c.id))}</ul>
          )}
        </div>
      </div>
    </section>
  );
}
