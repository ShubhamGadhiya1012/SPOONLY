import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import TestimonialsSection from '../../components/sections/TestimonialsSection';
import productService from '../../services/productService';
import { useSite } from '../../context/SiteContext';
import { assetUrl, productImages } from '../../utils/helpers';
import '../../styles/home.css';

// Simple, photo-led home page (no 3D, no scroll animation).
// Every text and every photo comes from Admin -> Settings -> Home Page (defaults: utils/constants.js).
// Category photos come from Admin -> Categories -> Photo (else the first product photo of that category).

const list = (t) => String(t || '').split(',').map((x) => x.trim()).filter(Boolean);
const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export default function Home() {
  const { settings: s, waLink } = useSite();
  const [cats, setCats] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    document.title = `${s.site_name} - ${s.site_tagline}`;
    productService.getCategories().then((c) => setCats(c || [])).catch(() => setCats([]));
    productService.getAll({ limit: 100 }).then((r) => setProducts(r?.data || [])).catch(() => setProducts([]));
  }, []); // eslint-disable-line

  // one photo per category: its own photo, else the first product photo of that category
  const range = useMemo(() => cats.filter((c) => c.status !== 'inactive').map((c) => {
    const p = products.find((x) => String(x.category_id) === String(c.id) && productImages(x).length);
    return { ...c, photo: c.image ? assetUrl(c.image) : p ? productImages(p)[0] : '' };
  }), [cats, products]);

  const catalog = s.catalog_pdf ? `${assetUrl(s.catalog_pdf)}?download=1&name=${encodeURIComponent(`${s.site_name} Catalogue.pdf`)}` : '';
  const why = [1, 2, 3].map((n) => ({ title: s[`why_${n}_title`], text: s[`why_${n}_text`] })).filter((x) => x.title);
  const badges = list(s.about_badges);

  return (
    <div className="hm">
      {/* ---------- hero: full-width photo ---------- */}
      <section className="hm-hero">
        <img className="hm-hero-img" src={assetUrl(s.home_hero_image)} alt="" fetchpriority="high" />
        <div className="hm-hero-shade" aria-hidden="true" />
        <div className="hm-wrap hm-hero-in">
          <span className="hm-eyebrow light">{s.home_eyebrow}</span>
          <h1>{s.hero_title}</h1>
          <p>{s.hero_subtitle}</p>
          <div className="hm-btns">
            <Link to="/products" className="hm-btn hm-btn-light">{s.hero_cta_text} <Arrow /></Link>
            {catalog
              ? <a href={catalog} download className="hm-btn hm-btn-line">{s.catalog_label || 'Get Catalogue'}</a>
              : <Link to="/contact" className="hm-btn hm-btn-line">Get a quote</Link>}
          </div>
        </div>
        {badges.length > 0 && (
          <ul className="hm-badges hm-wrap">
            {badges.map((b) => <li key={b}>{b}</li>)}
          </ul>
        )}
      </section>

      {/* ---------- about ---------- */}
      <section className="hm-sec">
        <div className="hm-wrap hm-split">
          <div className="hm-photo"><img src={assetUrl(s.home_about_image)} alt={s.scene_about_title} loading="lazy" /></div>
          <div className="hm-copy">
            <span className="hm-eyebrow">About {s.site_name}</span>
            <h2>{s.scene_about_title}</h2>
            <p>{s.about_text_1}</p>
            {s.about_text_2 && <p>{s.about_text_2}</p>}
            <Link to="/about" className="hm-link">More about us <Arrow /></Link>
          </div>
        </div>
      </section>

      {/* ---------- product range ---------- */}
      {range.length > 0 && (
        <section className="hm-sec hm-alt">
          <div className="hm-wrap">
            <div className="hm-head">
              <div>
                <span className="hm-eyebrow">Our range</span>
                <h2>{s.home_range_title}</h2>
                {s.home_range_text && <p>{s.home_range_text}</p>}
              </div>
              <Link to="/products" className="hm-btn hm-btn-dark">{s.home_view_all_text} <Arrow /></Link>
            </div>
            <div className="hm-range">
              {range.map((c) => (
                <Link key={c.id} to={`/products?category=${c.slug}`} className="hm-cat">
                  <span className="hm-cat-img">{c.photo ? <img src={c.photo} alt={c.name} loading="lazy" /> : <i aria-hidden="true" />}</span>
                  <span className="hm-cat-txt">
                    <b>{c.name}</b>
                    {c.description && <small>{c.description}</small>}
                    <em>View products <Arrow /></em>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- custom print ---------- */}
      <section className="hm-sec">
        <div className="hm-wrap hm-split rev">
          <div className="hm-photo"><img src={assetUrl(s.home_custom_image)} alt={s.home_custom_title} loading="lazy" /></div>
          <div className="hm-copy">
            <span className="hm-eyebrow">Bulk &amp; custom orders</span>
            <h2>{s.home_custom_title}</h2>
            <p>{s.home_custom_text}</p>
            <div className="hm-btns">
              <Link to="/contact" className="hm-btn hm-btn-dark">Get a quote <Arrow /></Link>
              <a href={waLink('Hello SPOONLY, I would like a quote for custom printed tableware.')} target="_blank" rel="noopener noreferrer" className="hm-btn hm-btn-outline">WhatsApp us</a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- why us ---------- */}
      {why.length > 0 && (
        <section className="hm-sec hm-alt">
          <div className="hm-wrap">
            <div className="hm-head center">
              <div>
                <span className="hm-eyebrow">Why choose us</span>
                <h2>{s.why_title}</h2>
              </div>
            </div>
            <div className="hm-why">
              {why.map((w, i) => (
                <div key={w.title}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- closing banner ---------- */}
      <section className="hm-banner">
        <img src={assetUrl(s.home_banner_image)} alt="" loading="lazy" />
        <div className="hm-banner-shade" aria-hidden="true" />
        <div className="hm-wrap hm-banner-in">
          <h2>{s.cta_heading}</h2>
          {s.home_banner_text && <p>{s.home_banner_text}</p>}
          <div className="hm-btns">
            <Link to="/contact" className="hm-btn hm-btn-light">Get a quote <Arrow /></Link>
            <a href={waLink('Hello SPOONLY, I would like to enquire about your tableware.')} target="_blank" rel="noopener noreferrer" className="hm-btn hm-btn-line">WhatsApp Inquiry</a>
          </div>
        </div>
      </section>

      {/* client reviews (Admin -> Testimonials, active ones only) */}
      <TestimonialsSection />
    </div>
  );
}
