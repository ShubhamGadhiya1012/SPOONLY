import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CountUp from '../common/CountUp';
import { LAND_DOTS, PLACES } from './worldDots';

gsap.registerPlugin(ScrollTrigger);

// "Our reach": heading + counters on top, then side by side:
//   left  = a 3D orbit of every kind of business that uses SPOONLY, your logo in the centre
//           (ring 1 = items1, ring 2 = items2; hover a ring to pause it)
//   right = a dotted world map with the export routes India -> USA and India -> Canada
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

// a curved route from India to a pin; lift = how high the curve's top sits above the straight line
const arc = ([x1, y1], [x2, y2], lift) => {
  const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2 - lift * 2;
  return `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`;
};
const ROUTES = [
  { key: 'usa', to: PLACES.usa, lift: 66, name: 'USA', dur: 5.2 },
  { key: 'canada', to: PLACES.canada, lift: 96, name: 'Canada', dur: 6 },
];
// only the part of the world between North America and India is shown
const VIEW = '120 4 640 250';

function RouteMap() {
  return (
    <div className="rm">
      <div className="rm-head">
        <span className="rm-tag"><i />Export routes</span>
        <span className="rm-hq">HQ · Ahmedabad, India</span>
      </div>
      <svg className="rm-svg" viewBox={VIEW} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <linearGradient id="rmGrad" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#f1d79a" />
            <stop offset=".55" stopColor="#d9b25f" />
            <stop offset="1" stopColor="var(--lime)" />
          </linearGradient>
          <radialGradient id="rmGlow">
            <stop offset="0" stopColor="#f1d79a" stopOpacity=".55" />
            <stop offset="1" stopColor="#f1d79a" stopOpacity="0" />
          </radialGradient>
          <filter id="rmBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4" /></filter>
        </defs>
        <path className="rm-land" d={LAND_DOTS} />
        {[PLACES.india, PLACES.usa].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="46" fill="url(#rmGlow)" opacity=".5" />)}
        {ROUTES.map((r, i) => {
          const d = arc(PLACES.india, r.to, r.lift);
          return (
            <g className={`rm-route r${i}`} key={r.key}>
              <path className="rm-arc-glow" d={d} filter="url(#rmBlur)" pathLength="1" />
              <path className="rm-arc" d={d} pathLength="1" />
              <path className="rm-flow" d={d} />
              <circle className="rm-plane" r="3.2">
                <animateMotion dur={`${r.dur}s`} repeatCount="indefinite" path={d} begin={`${1.6 + i * 0.8}s`} calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1" />
              </circle>
            </g>
          );
        })}
        {/* pins */}
        <g className="rm-pin hq" transform={`translate(${PLACES.india})`}>
          <circle className="rm-ping" r="6" /><circle className="rm-ping p2" r="6" />
          <circle className="rm-dot" r="5" />
          <text x="10" y="18">INDIA</text>
        </g>
        <g className="rm-pin" transform={`translate(${PLACES.usa})`}>
          <circle className="rm-ping" r="5" /><circle className="rm-dot" r="4" />
          <text x="-8" y="20" textAnchor="end">USA</text>
        </g>
        <g className="rm-pin" transform={`translate(${PLACES.canada})`}>
          <circle className="rm-ping p2" r="5" /><circle className="rm-dot" r="4" />
          <text x="-10" y="-8" textAnchor="end">CANADA</text>
        </g>
      </svg>
    </div>
  );
}

export default function ReachSection({ eyebrow, title, text, items1 = [], items2 = [], stats, logo, siteName, actions }) {
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (RM) { el.classList.add('is-in'); return undefined; }
    let ctx;
    // created a moment later: the 3D story above sets its own height first
    const t = setTimeout(() => {
      ctx = gsap.context(() => {
        // entrance: heading words, text, map card, counters; the routes draw when .is-in is added
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 72%', once: true }, onStart: () => el.classList.add('is-in') });
        tl.from(el.querySelectorAll('.rc-eyebrow, .rc-w'), { yPercent: 110, opacity: 0, duration: 0.9, ease: 'power4.out', stagger: 0.045 })
          .from(el.querySelector('.rc-text'), { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
          .from(el.querySelectorAll('.rc-orb, .rm'), { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12, clearProps: 'transform,opacity' }, 0.1)
          .from(el.querySelectorAll('.orb-path'), { scale: 0.2, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.15 }, 0.3)
          .from(el.querySelector('.orb-core'), { scale: 0, duration: 1.1, ease: 'back.out(1.8)' }, 0.45)
          .from(el.querySelectorAll('.rc-stat'), { y: 20, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }, 0.35);
        // the orbit leans back and turns a little as the section passes
        gsap.fromTo(el.querySelector('.orb-stage'), { '--tilt': '66deg', '--rz': '-8deg' }, {
          '--tilt': '52deg', '--rz': '6deg', ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        });
      }, el);
      ScrollTrigger.refresh();
    }, 450);
    return () => {
      clearTimeout(t);
      if (ctx) ctx.revert();
    };
  }, []);

  const words = String(title || '').split(/\s+/).filter(Boolean);

  return (
    <section className="rc" ref={root} aria-label={title}>
      <div className="rc-grid">
        <div className="rc-copy">
          <span className="rc-mask"><span className="rc-eyebrow">{eyebrow}</span></span>
          <h3>{words.map((w, i) => <span className="rc-mask" key={i}><span className="rc-w">{w}</span></span>)}</h3>
          {text && <p className="rc-text">{text}</p>}
        </div>
        <div className="rc-side">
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
      </div>

      <div className="rc-vis">
        <div className="rc-orb" aria-hidden="true">
          <span className="rm-tag"><i />Who we serve</span>
          <div className="orb-wrap">
            <div className="orb-stage">
              <div className="orb-plane">
                <span className="orb-pulse" /><span className="orb-pulse p2" /><span className="orb-pulse p3" />
                <Ring items={items1} k={1} />
                <Ring items={items2} k={2} />
                <div className="orb-core">
                  <div className="orb-core-face">{logo && <img src={logo} alt="" />}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <RouteMap />
      </div>
      {/* the same list for screen readers */}
      <ul className="sr-only">{[...items1, ...items2].map((t) => <li key={t}>{t}</li>)}</ul>
      {siteName && <span className="sr-only">{siteName}</span>}
    </section>
  );
}
