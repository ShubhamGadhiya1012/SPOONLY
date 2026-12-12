import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CountUp from '../../components/common/CountUp';
import settingsService from '../../services/settingsService';
import { TrustIcon } from '../../components/sections/AboutSections';
import { useSite } from '../../context/SiteContext';
import { assetUrl, toLines } from '../../utils/helpers';
import '../../styles/about.css';

// About page, compact and light: hero + counters, story, mission & vision, why us, team (max 3 cards), call-to-action.
// Texts come from Admin -> Settings, the team from Admin -> Team. Blocks only fade up once on scroll.
const ico = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };
const WHY = [
  { title: 'Eco friendly', text: 'Compostable, biodegradable paper cutlery that replaces plastic without compromise.',
    icon: <svg viewBox="0 0 24 24" {...ico}><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7" /></svg> },
  { title: 'Food safe', text: 'BPA free and FSC certified paper. Clean and hygienic for hot and cold food.',
    icon: <svg viewBox="0 0 24 24" {...ico}><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg> },
  { title: 'Reliable supply', text: 'Steady stock and on-time delivery for caterers, restaurants, hotels and events.',
    icon: <svg viewBox="0 0 24 24" {...ico}><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg> },
  { title: 'Fair pricing', text: 'Honest prices, with bulk packs and custom bundles on request.',
    icon: <svg viewBox="0 0 24 24" {...ico}><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.5" /></svg> },
];
const Check = () => <svg viewBox="0 0 20 20" {...ico} strokeWidth={2}><path d="M5 10.5l3.2 3L15 7" /></svg>;
const LinkedIn = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.95c0-1.18-.02-2.7-1.65-2.7-1.65 0-1.9 1.29-1.9 2.62V21h-4z" />
  </svg>
);

const Person = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="9" r="4" /><path d="M3.5 24c0-5 3.8-8 8.5-8s8.5 3 8.5 8z" /></svg>
);

function TeamCard({ m, i }) {
  const [bad, setBad] = useState(false); // photo file missing -> show the profile icon
  return (
    <article className={`ab-member c${i % 3}`}>
      <div className="ab-avatar">
        {m.image && !bad ? <img src={assetUrl(m.image)} alt="" loading="lazy" onError={() => setBad(true)} /> : <Person />}
      </div>
      <div className="ab-meta">
        <h3>{m.name}</h3>
        {m.designation && <span>{m.designation}</span>}
        {m.bio && <p>{m.bio}</p>}
      </div>
      {m.linkedin && (
        <a className="ab-in" href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`}><LinkedIn /></a>
      )}
    </article>
  );
}

// light reveal: blocks fade up once when they scroll into view (plain CSS, no scroll-linked 3D)
function useReveal(root, dep) {
  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const items = [...el.querySelectorAll('[data-r]')];
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((n) => n.classList.add('is-in'));
      return undefined;
    }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root, dep]);
}

export default function About() {
  const root = useRef(null);
  const { settings: s, waLink } = useSite();
  const [team, setTeam] = useState([]);

  useEffect(() => {
    document.title = `About | ${s.site_name || 'Spoonly'}`;
    settingsService.getTeam().then((r) => setTeam((r || []).slice(0, 3))).catch(() => {});
  }, []); // eslint-disable-line
  useReveal(root, team.length);

  const badges = String(s.about_badges || '').split(',').map((b) => b.trim()).filter(Boolean);
  const stats = [1, 2, 3, 4].map((n) => ({ value: s[`stat_${n}_value`], label: s[`stat_${n}_label`] })).filter((x) => x.value);
  const points = toLines(s.mission_points);
  const story = [s.about_us_2, s.about_us_3, s.about_text_2].filter(Boolean);

  return (
    <div className="ab" ref={root}>
      {/* 1. hero */}
      <section className="ab-hero">
        <div className="ab-wrap ab-hero-grid">
          <div className="ab-hero-copy" data-r>
            <span className="ab-eyebrow">About {s.site_name}</span>
            <h1>{s.about_heading}</h1>
            {s.about_text_1 && <p className="ab-intro">{s.about_text_1}</p>}
            {badges.length > 0 && (
              <ul className="ab-badges">{badges.map((b) => <li key={b}><Check />{b}</li>)}</ul>
            )}
          </div>
          {stats.length > 0 && (
            <div className="ab-stats-wrap" data-r>
              <div className="ab-stats">
                {stats.map((x, i) => (
                  <div className="ab-stat" key={x.label}>
                    <b><CountUp value={x.value} delay={i * 120} /></b>
                    <span>{x.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. story */}
      <section className="ab-sec">
        <div className="ab-wrap ab-story">
          <div className="ab-story-head">
            <div data-r>
              <span className="ab-eyebrow">Our story</span>
              <h2>About us</h2>
              {s.about_us_tagline && <p className="ab-tagline">{s.about_us_tagline}</p>}
            </div>
          </div>
          <div className="ab-story-copy">
            {s.about_us_1 && <p className="ab-lead" data-r>{s.about_us_1}</p>}
            {story.map((t) => <p key={t} data-r>{t}</p>)}
            {s.company_name && (
              <p className="ab-maker" data-r>
                <span>Manufactured by</span>
                <b>{s.company_name}</b>
                {s.contact_address && <small>{s.contact_address}</small>}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 3. mission & vision */}
      <section className="ab-mv">
        <span className="ab-mv-glow" aria-hidden="true" />
        <div className="ab-wrap ab-mv-grid">
          <div className="ab-mv-card" data-r>
            <span className="ab-mv-ico"><svg viewBox="0 0 32 32" {...ico}><circle cx="14" cy="18" r="10" /><circle cx="14" cy="18" r="5.5" /><circle cx="14" cy="18" r="1.2" /><path d="M14 18L26 6M22 5v5h5" /></svg></span>
            <span className="ab-eyebrow">Our mission</span>
            <p className="ab-mv-text">{s.mission_text}</p>
            {points.length > 0 && <ul className="ab-points">{points.map((p) => <li key={p}><Check />{p}</li>)}</ul>}
          </div>
          <div className="ab-mv-card" data-r>
            <span className="ab-mv-ico"><svg viewBox="0 0 32 32" {...ico}><path d="M2 16s5-9 14-9 14 9 14 9-5 9-14 9S2 16 2 16z" /><circle cx="16" cy="16" r="4.5" /></svg></span>
            <span className="ab-eyebrow">Our vision</span>
            <p className="ab-mv-text">{s.vision_text_1}</p>
            {s.vision_text_2 && <p className="ab-mv-sub">{s.vision_text_2}</p>}
            <ul className="ab-trust">{Object.keys(TrustIcon).map((k) => <li key={k}>{TrustIcon[k]}<span>{k}</span></li>)}</ul>
          </div>
        </div>
      </section>

      {/* 4. why us */}
      <section className="ab-sec">
        <div className="ab-wrap">
          <div className="ab-head" data-r>
            <span className="ab-eyebrow">Why choose us</span>
            <h2>Why {s.site_name}</h2>
          </div>
          <div className="ab-why" data-r>
            {WHY.map((w, i) => (
              <div className={`ab-why-item c${i % 3}`} key={w.title}>
                <span className="ab-why-ico">{w.icon}</span>
                <small>{String(i + 1).padStart(2, '0')}</small>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. team: up to 3 compact cards */}
      {team.length > 0 && (
        <section className="ab-sec">
          <div className="ab-wrap">
            <div className="ab-head" data-r>
              <span className="ab-eyebrow">Our team</span>
              <h2>The people behind {s.site_name}</h2>
            </div>
            <div className="ab-team">
              {team.map((m, i) => <TeamCard key={m.id ?? i} m={m} i={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* 6. call to action */}
      <section className="ab-sec ab-cta-sec">
        <div className="ab-wrap">
          <div className="ab-cta" data-r>
            <h3>{s.cta_heading}</h3>
            <div className="ab-cta-btns">
              <Link to="/products" className="ab-btn ab-btn-p">Explore products</Link>
              <a href={waLink('Hi SPOONLY, I would like to know more.')} target="_blank" rel="noopener noreferrer" className="ab-btn ab-btn-g">WhatsApp Inquiry</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
