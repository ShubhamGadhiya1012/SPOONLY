import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CountUp from '../common/CountUp';

gsap.registerPlugin(ScrollTrigger);

// "Our reach": a 3D orbit of every kind of business that uses SPOONLY, with your logo in the centre,
// plus counters that run up when the section comes into view.
//   ring 1 = items1 (inner ring), ring 2 = items2 (outer ring, turns the other way)
//   The orbit tilts while you scroll and follows the mouse on desktop. Hover a ring to pause it.
//   stats = [{ value: '500+', label: 'Happy clients' }, ...]
//   actions = buttons shown under the counters (View all products / Contact / WhatsApp)
function Ring({ items, k }) {
  return (
    <div className={`orb-ring r${k}`}>
      <span className="orb-path" aria-hidden="true" />
      {items.map((t, i) => (
        <div className="orb-item" key={t} style={{ '--a': `${(360 / items.length) * i + (k === 2 ? 18 : 0)}deg` }}>
          <div className="orb-fix">
            <div className={`orb-face c${(i + k) % 3}`} style={{ '--d': `${0.5 + ((i * 7) % items.length) * 0.05 + (k - 1) * 0.15}s` }}>
              <i>{t.charAt(0).toUpperCase()}</i>
              <span>{t}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ReachSection({ eyebrow, title, text, items1, items2, stats, logo, siteName, actions }) {
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (RM) { el.classList.add('is-in'); return undefined; }
    let ctx; let onMove;
    // created a moment later: the 3D story above sets its own height first
    const t = setTimeout(() => {
      ctx = gsap.context(() => {
        const stage = el.querySelector('.orb-stage');
        // entrance: heading words, rings open from the centre, items pop in, counters run
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 72%', once: true }, onStart: () => el.classList.add('is-in') });
        tl.from(el.querySelectorAll('.rc-eyebrow, .rc-w'), { yPercent: 110, opacity: 0, duration: 0.9, ease: 'power4.out', stagger: 0.045 })
          .from(el.querySelector('.rc-text'), { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
          // (the rings and faces keep their CSS spin / tilt; only their insides are animated)
          .from(el.querySelectorAll('.orb-path'), { scale: 0.2, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.15 }, 0.1)
          .from(el.querySelector('.orb-core'), { scale: 0, duration: 1.1, ease: 'back.out(1.8)' }, 0.25)

          .from(el.querySelectorAll('.rc-stat'), { y: 20, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }, 0.35);
        // scroll: the orbit leans back and turns a little as the section passes
        gsap.fromTo(stage, { '--tilt': '68deg', '--rz': '-8deg' }, {
          '--tilt': '50deg', '--rz': '6deg', ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        });
        gsap.fromTo(el.querySelector('.rc-glow'), { yPercent: -15 }, { yPercent: 15, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
        // mouse: the whole orbit follows the pointer (desktop)
        if (window.matchMedia('(pointer:fine)').matches) {
          const ry = gsap.quickTo(stage, '--ry', { duration: 1.2, ease: 'power3.out' });
          const rx = gsap.quickTo(stage, '--rx', { duration: 1.2, ease: 'power3.out' });
          gsap.set(stage, { '--ry': 0, '--rx': 0 });
          onMove = (e) => {
            const b = el.getBoundingClientRect();
            ry(((e.clientX - b.left) / b.width - 0.5) * 16);
            rx(-((e.clientY - b.top) / b.height - 0.5) * 8);
          };
          el.addEventListener('pointermove', onMove);
        }
      }, el);
      ScrollTrigger.refresh();
    }, 450);
    return () => {
      clearTimeout(t);
      if (onMove) el.removeEventListener('pointermove', onMove);
      if (ctx) ctx.revert();
    };
  }, []);

  const words = String(title || '').split(/\s+/).filter(Boolean);

  return (
    <section className="rc" ref={root} aria-label={title}>
      <div className="rc-glow" aria-hidden="true" />
      <div className="rc-grid">
        <div className="rc-copy">
          <span className="rc-mask"><span className="rc-eyebrow">{eyebrow}</span></span>
          <h3>{words.map((w, i) => <span className="rc-mask" key={i}><span className="rc-w">{w}</span></span>)}</h3>
          {text && <p className="rc-text">{text}</p>}
          <div className="rc-stats">
            {stats.filter((x) => x.value).map((x, i) => (
              <div className={`rc-stat c${i % 3}`} key={x.label}>
                <b className="rc-num"><CountUp value={x.value} delay={250 + i * 120} /></b>
                <span>{x.label}</span>
              </div>
            ))}
          </div>
          {actions && <div className="rc-btns">{actions}</div>}
        </div>

        <div className="orb-wrap" aria-hidden="true">
          <div className="orb-stage">
            <div className="orb-plane">
              <span className="orb-pulse" /><span className="orb-pulse p2" /><span className="orb-pulse p3" />
              <Ring items={items1} k={1} />
              <Ring items={items2} k={2} />
              <div className="orb-core">
                <div className="orb-core-face"><img src={logo} alt="" /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* the same list for screen readers */}
      <ul className="sr-only">{[...items1, ...items2].map((t) => <li key={t}>{t}</li>)}</ul>
      <span className="sr-only">{siteName}</span>
    </section>
  );
}
