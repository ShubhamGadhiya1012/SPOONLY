import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CountUp from '../../components/common/CountUp';
import { gsap, ScrollTrigger } from '../../animations/gsap/ScrollAnimations';
import settingsService from '../../services/settingsService';
import { TrustIcon } from '../../components/sections/AboutSections';
import { onLoaderDone } from '../../components/loader/loaderState';
import { useSite } from '../../context/SiteContext';
import { assetUrl, initials, toLines } from '../../utils/helpers';
import '../../styles/about.css';

// About page. Every text comes from Admin -> Settings (About / Home Page), the team from Admin -> Team.
//   1. hero: heading + intro on the left, the 4 counters in one dark panel on the right
//   2. story: "About us" copy, with the heading kept in view on the left
//   3. mission & vision: two panels on the deep green band
//   4. why us: 4 points in one row
//   5. team: one row of portrait cards that scrolls sideways (never wraps to a new line), with a 3D
//      "coverflow": the cards turn towards the middle of the row as it scrolls. Arrows / drag on desktop, swipe on phones.
//   6. a slim call-to-action bar
// Motion (desktop and phones): every block comes in out of depth (tilted back in 3D) and is tied to the
// scroll position, so it moves with the finger / wheel; the hero plays once the loading screen has left.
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
const Arrow = ({ d }) => <svg viewBox="0 0 24 24" {...ico} strokeWidth={1.8}><path d={d} /></svg>;
const LinkedIn = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.95c0-1.18-.02-2.7-1.65-2.7-1.65 0-1.9 1.29-1.9 2.62V21h-4z" />
  </svg>
);

function TeamCard({ m, i }) {
  return (
    <div className="ab-slot">
      <article className={`ab-member c${i % 3}`}>
        <div className="ab-photo">
          {m.image
            ? <img src={assetUrl(m.image)} alt={m.name} loading="lazy" draggable="false" />
            : <span className="ab-mono" aria-hidden="true">{initials(m.name)}</span>}
          {m.bio && <p className="ab-bio">{m.bio}</p>}
        </div>
        <div className="ab-meta">
          <div>
            <h3>{m.name}</h3>
            {m.designation && <span>{m.designation}</span>}
          </div>
          {m.linkedin && (
            <a className="ab-in" href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`}><LinkedIn /></a>
          )}
        </div>
      </article>
    </div>
  );
}

// the sideways team row: arrows, mouse drag, and the 3D turn of every card
function useTeamRow(track, count) {
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = track.current;
    if (!el || !count) return undefined;
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const start = el.scrollLeft < 4;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
      const scrollable = !(start && end);
      el.classList.toggle('is-scroll', scrollable);
      const box = el.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      el.querySelectorAll('.ab-member').forEach((c) => {
        let d = 0;
        if (scrollable && !RM) {
          const r = c.getBoundingClientRect();
          d = Math.max(-1.3, Math.min(1.3, (r.left + r.width / 2 - mid) / (box.width / 2)));
        }
        c.style.setProperty('--ry', `${(-d * 16).toFixed(2)}deg`);
        c.style.setProperty('--sc', (1 - Math.min(1, Math.abs(d)) * 0.07).toFixed(3));
        c.style.setProperty('--dim', (Math.min(1, Math.abs(d)) * 0.35).toFixed(3));
      });
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };

    // drag with the mouse (touch already swipes natively)
    let down = false; let moved = false; let x0 = 0; let s0 = 0;
    const onDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft;
    };
    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; el.classList.add('is-drag'); }
      if (moved) el.scrollLeft = s0 - dx;
    };
    const onUp = () => { if (!down) return; down = false; el.classList.remove('is-drag'); };
    const onClick = (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };

    paint();
    el.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('click', onClick, true);
    const imgs = [...el.querySelectorAll('img')];
    imgs.forEach((im) => im.addEventListener('load', queue));
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('click', onClick, true);
      imgs.forEach((im) => im.removeEventListener('load', queue));
    };
  }, [track, count]);

  const go = (dir) => {
    const el = track.current;
    const card = el?.querySelector('.ab-slot');
    if (!card) return;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };
  return { edge, go };
}

// scroll-driven 3D motion for the whole page
function useAboutMotion(root, teamCount) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let unLoader = () => {};
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const P = 1100; // perspective of every 3D move
      const mm = gsap.matchMedia();

      // ----- hero: plays once, after the loading screen has gone -----
      const hero = gsap.timeline({ paused: true });
      hero.from(q('.ab-hero-copy > *'), { yPercent: 60, rotateX: -50, opacity: 0, transformPerspective: P, transformOrigin: '50% 100%', duration: 1.2, ease: 'expo.out', stagger: 0.08 })
        .from(q('.ab-stats'), { rotateX: 40, rotateY: -24, y: 90, z: -200, opacity: 0, transformPerspective: 1400, duration: 1.6, ease: 'expo.out' }, 0.15)
        .from(q('.ab-stat'), { opacity: 0, y: 24, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.55);
      unLoader = onLoaderDone(() => hero.play());

      // the hero sinks back into depth as you scroll away from it
      gsap.to(q('.ab-stats-wrap'), {
        rotateX: 22, rotateY: 10, y: -30, scale: 0.9, opacity: 0.35, transformPerspective: 1400, ease: 'none',
        scrollTrigger: { trigger: q('.ab-hero')[0], start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(q('.ab-hero-copy'), {
        y: -60, opacity: 0.2, ease: 'none',
        scrollTrigger: { trigger: q('.ab-hero')[0], start: 'top top', end: 'bottom top', scrub: true },
      });

      // ----- every [data-3d] block rises out of depth, tied to the scroll -----
      q('[data-3d]').forEach((b) => {
        gsap.fromTo(b,
          { rotateX: -28, y: 90, z: -120, opacity: 0, transformPerspective: P, transformOrigin: '50% 0%' },
          { rotateX: 0, y: 0, z: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: b, start: 'top 98%', end: 'top 60%', scrub: 0.6 } });
      });

      // ----- mission & vision: the two panels swing in like doors (desktop) / flip up (phones) -----
      const cards = q('.ab-mv-card');
      mm.add('(min-width: 1001px)', () => {
        cards.forEach((c, i) => {
          gsap.fromTo(c,
            { rotateY: i ? -32 : 32, x: i ? 80 : -80, z: -160, opacity: 0, transformPerspective: P, transformOrigin: i ? '100% 50%' : '0% 50%' },
            { rotateY: 0, x: 0, z: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: q('.ab-mv')[0], start: 'top 85%', end: 'top 30%', scrub: 0.6 } });
        });
      });
      mm.add('(max-width: 1000px)', () => {
        cards.forEach((c) => {
          gsap.fromTo(c,
            { rotateX: -40, y: 80, z: -120, opacity: 0, transformPerspective: P, transformOrigin: '50% 0%' },
            { rotateX: 0, y: 0, z: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top 98%', end: 'top 55%', scrub: 0.6 } });
        });
      });

      // ----- why us: the four tiles flip up one after another -----
      const why = q('.ab-why')[0];
      if (why) {
        gsap.fromTo(q('.ab-why-item'),
          { rotateX: -80, opacity: 0, transformPerspective: P, transformOrigin: '50% 0%' },
          { rotateX: 0, opacity: 1, ease: 'none', stagger: 0.18, scrollTrigger: { trigger: why, start: 'top 92%', end: 'top 45%', scrub: 0.6 } });
      }

      // ----- team: the cards fly in from the right, turned in 3D -----
      const row = q('.ab-team-track')[0];
      if (row) {
        gsap.fromTo(q('.ab-slot'),
          { x: 160, rotateY: -55, z: -200, opacity: 0, transformPerspective: P, transformOrigin: '0% 50%' },
          { x: 0, rotateY: 0, z: 0, opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: row, start: 'top 95%', end: 'top 45%', scrub: 0.6 } });
      }

      // ----- the green band drifts a little slower than the page (depth) -----
      gsap.fromTo(q('.ab-mv-glow'), { yPercent: -20 }, { yPercent: 20, ease: 'none', scrollTrigger: { trigger: q('.ab-mv')[0], start: 'top bottom', end: 'bottom top', scrub: true } });
    }, el);

    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => { clearTimeout(t); unLoader(); ctx.revert(); };
  }, [root, teamCount]);
}

export default function About() {
  const root = useRef(null);
  const track = useRef(null);
  const { settings: s, waLink } = useSite();
  const [team, setTeam] = useState([]);

  useEffect(() => {
    document.title = `About | ${s.site_name || 'Spoonly'}`;
    settingsService.getTeam().then((r) => setTeam(r || [])).catch(() => {});
  }, []); // eslint-disable-line
  useAboutMotion(root, team.length);
  const { edge, go } = useTeamRow(track, team.length);

  const badges = String(s.about_badges || '').split(',').map((b) => b.trim()).filter(Boolean);
  const stats = [1, 2, 3, 4].map((n) => ({ value: s[`stat_${n}_value`], label: s[`stat_${n}_label`] })).filter((x) => x.value);
  const points = toLines(s.mission_points);
  const story = [s.about_us_2, s.about_us_3, s.about_text_2].filter(Boolean);

  return (
    <div className="ab" ref={root}>
      {/* 1. hero */}
      <section className="ab-hero">
        <div className="ab-wrap ab-hero-grid">
          <div className="ab-hero-copy">
            <span className="ab-eyebrow">About {s.site_name}</span>
            <h1>{s.about_heading}</h1>
            {s.about_text_1 && <p className="ab-intro">{s.about_text_1}</p>}
            {badges.length > 0 && (
              <ul className="ab-badges">{badges.map((b) => <li key={b}><Check />{b}</li>)}</ul>
            )}
          </div>
          {stats.length > 0 && (
            <div className="ab-stats-wrap">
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
            <div data-3d>
              <span className="ab-eyebrow">Our story</span>
              <h2>About us</h2>
              {s.about_us_tagline && <p className="ab-tagline">{s.about_us_tagline}</p>}
            </div>
          </div>
          <div className="ab-story-copy">
            {s.about_us_1 && <p className="ab-lead" data-3d>{s.about_us_1}</p>}
            {story.map((t) => <p key={t} data-3d>{t}</p>)}
            {s.company_name && (
              <p className="ab-maker" data-3d>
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
          <div className="ab-mv-card">
            <span className="ab-mv-ico"><svg viewBox="0 0 32 32" {...ico}><circle cx="14" cy="18" r="10" /><circle cx="14" cy="18" r="5.5" /><circle cx="14" cy="18" r="1.2" /><path d="M14 18L26 6M22 5v5h5" /></svg></span>
            <span className="ab-eyebrow">Our mission</span>
            <p className="ab-mv-text">{s.mission_text}</p>
            {points.length > 0 && <ul className="ab-points">{points.map((p) => <li key={p}><Check />{p}</li>)}</ul>}
          </div>
          <div className="ab-mv-card">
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
          <div className="ab-head" data-3d>
            <span className="ab-eyebrow">Why choose us</span>
            <h2>Why {s.site_name}</h2>
          </div>
          <div className="ab-why">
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

      {/* 5. team: one sideways row */}
      {team.length > 0 && (
        <section className="ab-sec ab-team-sec">
          <div className="ab-wrap ab-team-head">
            <div className="ab-team-intro" data-3d>
              <span className="ab-eyebrow">Our team</span>
              <h2>The people behind {s.site_name}</h2>
              <p>A small, dedicated team that takes care of every order, from the first enquiry to delivery.</p>
            </div>
            <div className="ab-team-ctrl">
              <Link to="/contact" className="ab-link">Talk to our team <span aria-hidden="true">→</span></Link>
              {!(edge.start && edge.end) && (
                <div className="ab-nav">
                  <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous team members"><Arrow d="M15 5l-7 7 7 7" /></button>
                  <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Next team members"><Arrow d="M9 5l7 7-7 7" /></button>
                </div>
              )}
            </div>
          </div>
          <div className="ab-team-track" ref={track} tabIndex={0} aria-label="Team members">
            {team.map((m, i) => <TeamCard key={m.id ?? i} m={m} i={i} />)}
          </div>
        </section>
      )}

      {/* 6. call to action */}
      <section className="ab-sec ab-cta-sec">
        <div className="ab-wrap">
          <div className="ab-cta" data-3d>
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
