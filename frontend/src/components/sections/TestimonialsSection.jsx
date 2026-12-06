import { useEffect, useRef, useState } from 'react';
import settingsService from '../../services/settingsService';
import { assetUrl } from '../../utils/helpers';

// "What our clients say": the active testimonials from Admin -> Testimonials, as a compact row of cards.
//   - heading + average rating on the left of the header, prev / next arrows on the right
//   - the row scrolls sideways (swipe on phones, arrows on desktop) and snaps card by card
//   - long messages are cut to a few lines with a "Read more" toggle, so every card stays the same size
//   - nothing is shown when there is no active testimonial
const stars = (n) => Math.min(5, Math.max(0, Math.round(Number(n) || 0)));
// the card already shows a quote mark: drop quotes typed around the message in the admin
const clean = (m) => String(m || '').trim().replace(/^["“”'‘’]+|["“”'‘’]+$/g, '').trim();

function Stars({ value }) {
  const v = stars(value);
  return (
    <span className="tm-stars" role="img" aria-label={`${v} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className={i <= v ? 'on' : ''} aria-hidden="true">
          <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
        </svg>
      ))}
    </span>
  );
}

function Card({ t, i }) {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const msg = useRef(null);
  const [bad, setBad] = useState(false);

  // only offer "Read more" when the text is really cut off
  useEffect(() => {
    const el = msg.current;
    if (el) setLong(el.scrollHeight > el.clientHeight + 2);
  }, [t.message]);

  return (
    <article className={`tm-card c${i % 3}`} style={{ '--i': i }}>
      <div className="tm-top">
        <Stars value={t.rating} />
        <svg className="tm-quote" viewBox="0 0 32 24" aria-hidden="true">
          <path d="M0 24V14.4Q0 7.6 3.4 3.8T13 0v4.8Q9.2 5.4 7.6 7.6T6 12.6h6.6V24zm19.4 0V14.4q0-6.8 3.4-10.6T32.4 0v4.8q-3.8.6-5.4 2.8t-1.6 5h6.6V24z" />
        </svg>
      </div>
      <p ref={msg} className={`tm-msg ${open ? 'is-open' : ''}`}>{clean(t.message)}</p>
      {(long || open) && (
        <button type="button" className="tm-more" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
      <footer className="tm-who">
        {t.image && !bad
          ? <img src={assetUrl(t.image)} alt="" loading="lazy" onError={() => setBad(true)} />
          : (
            <span className="tm-avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="9" r="4" /><path d="M3.5 24c0-5 3.8-8 8.5-8s8.5 3 8.5 8z" /></svg>
            </span>
          )}
        <span>
          <b>{t.name}</b>
          {t.designation && <small>{t.designation}</small>}
        </span>
      </footer>
    </article>
  );
}

export default function TestimonialsSection({ eyebrow = 'Testimonials', title = 'What our clients say' }) {
  const [items, setItems] = useState([]);
  const [edge, setEdge] = useState({ start: true, end: true });
  const root = useRef(null);
  const track = useRef(null);

  useEffect(() => {
    settingsService.getTestimonials()
      .then((r) => setItems((r || []).filter((t) => t.message)))
      .catch(() => setItems([]));
  }, []);

  // show / hide the arrows depending on where the row is scrolled
  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };

  useEffect(() => {
    const el = root.current;
    if (!el || !items.length) return undefined;
    update();
    window.addEventListener('resize', update);
    // entrance: plain CSS, started when the section comes into view
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => { window.removeEventListener('resize', update); io.disconnect(); };
  }, [items.length]);

  const go = (dir) => {
    const el = track.current;
    const card = el?.querySelector('.tm-card');
    if (!card) return;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  if (!items.length) return null;

  const rated = items.filter((t) => stars(t.rating) > 0);
  const avg = rated.length ? rated.reduce((a, t) => a + stars(t.rating), 0) / rated.length : 0;
  const scrollable = !(edge.start && edge.end);

  return (
    <section className="tm" ref={root} aria-label={title}>
      <div className="tm-inner">
        <header className="tm-head">
          <div>
            <span className="tm-eyebrow">{eyebrow}</span>
            <h3>{title}</h3>
          </div>
          <div className="tm-side">
            {avg > 0 && (
              <div className="tm-score">
                <b>{avg.toFixed(1)}</b>
                <span>
                  <Stars value={avg} />
                  <small>{items.length} {items.length === 1 ? 'review' : 'reviews'}</small>
                </span>
              </div>
            )}
            {scrollable && (
              <div className="tm-nav">
                <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous testimonials">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
                </button>
                <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Next testimonials">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="tm-track" ref={track} onScroll={update} tabIndex={0} aria-label="Testimonials list">
          {items.map((t, i) => <Card key={t.id ?? i} t={t} i={i} />)}
        </div>
      </div>
    </section>
  );
}
