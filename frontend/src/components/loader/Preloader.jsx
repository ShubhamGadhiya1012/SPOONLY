import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSite } from '../../context/SiteContext';
import { getLenis } from '../../animations/smooth-scroll/LenisScroll';
import { isLoaderDone, markIntroDone, markLoaderDone, onLoaderFree } from './loaderState';

gsap.registerPlugin(ScrollTrigger);

// Loading screen, played on every full page load (first open and every refresh).
// No separate plain screen: the website itself stays behind, dimmed and blurred, and the logo plays on top.
//   1. a soft glow opens in the middle of the page
//   2. "SP" slides in from the left, "NLY" from the right, the spoon "OO" drops in and bounces;
//      where the spoon lands, brand-colour rings ripple out and little dots burst away
//   3. "Smart Way to Eat...." is written in, the TM pops, a shine runs across the logo
//   4. while the page finishes building behind it, the logo floats and its glow breathes (pure CSS,
//      so it keeps moving even while the browser is busy)
//   5. exit: the dim and blur clear and the logo flies into its place in the navbar
// The logo (/logo.png, 890 x 355) is cut into pieces with clip-path. The dark parts (tagline, TM) are
// shown white on the dark dim and turn back to their real colour as the logo lands in the navbar.
const PIECES = [
  { key: 'sp', clip: 'inset(0 73.3% 21% 0)' },          // SP (blue)
  { key: 'oo', clip: 'inset(0 42% 21% 26.7%)' },        // spoon + OO (green)
  { key: 'nly', clip: 'inset(36.7% 0 21% 58%)' },       // NLY (orange)
  { key: 'tm', clip: 'inset(18% 0 63.3% 91%)', dark: true },  // TM
  { key: 'tag', clip: 'inset(79% 0% 0% 0%)', dark: true },        // Smart Way to Eat....
];
const BRAND = ['var(--blue)', 'var(--green)', 'var(--orange)'];
const SPARKS = 18;
const MAX_WAIT = 9000; // never keep the loader longer than this (ms)

export default function Preloader() {
  const { siteName } = useSite();
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => !isLoaderDone());

  useEffect(() => {
    if (!visible) return undefined;
    const el = ref.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.style.overflow = 'hidden';
    // smooth scroll is created by the layout right after this effect: pause it while the loader is up
    const raf = requestAnimationFrame(() => getLenis()?.stop());

    let gone = false;
    let cancelled = false; // set on unmount (also React StrictMode's test unmount in dev)
    const finish = () => {
      if (gone) return;
      gone = true;
      gsap.ticker.lagSmoothing(0); // back to what smooth scroll (Lenis) needs
      setVisible(false);
      document.body.style.overflow = '';
      const lenis = getLenis();
      if (lenis) { lenis.resize(); lenis.start(); }
      ScrollTrigger.refresh();
    };

    let unFree = () => {};
    let cap;
    // gsap.context: on unmount (and React StrictMode's test unmount) every tween is undone,
    // so the logo is never left stuck in a hidden "from" state
    const ctx = gsap.context(() => {
      const q = (s) => el.querySelector(s);
      const qa = (s) => el.querySelectorAll(s);
      let left = false;

      const leave = () => ctx.add(() => {
        if (left || cancelled) return;
        left = true;
        markLoaderDone();
        if (reduced) { gsap.to(el, { opacity: 0, duration: 0.3, onComplete: finish }); return; }
        const logo = q('.pl-logo');
        const float = q('.pl-float');
        float.classList.add('is-still'); // stop the CSS float so the flight starts from a clean spot
        const tl = gsap.timeline({ onComplete: finish });
        tl.to(q('.pl-glow'), { scale: 0.4, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, 0)
          .to(q('.pl-dim'), { autoAlpha: 0, duration: 0.9, ease: 'power2.inOut' }, 0.15);
        // fly into the navbar logo when it is on screen, otherwise lift away
        const nav = document.querySelector('.sx-logo img');
        const t = nav && nav.getBoundingClientRect();
        if (t && t.width > 0 && t.bottom > 0) {
          const s = logo.getBoundingClientRect();
          tl.to(logo, {
            x: t.left + t.width / 2 - (s.left + s.width / 2),
            y: t.top + t.height / 2 - (s.top + s.height / 2),
            scale: t.width / s.width,
            duration: 1, ease: 'expo.inOut',
          }, 0.05)
            .to(qa('.pl-dark'), { filter: 'brightness(1) invert(0)', duration: 0.5, ease: 'none' }, 0.45)
            .to(logo, { autoAlpha: 0, duration: 0.2, ease: 'none' }, 1.0);
        } else {
          tl.to(logo, { yPercent: -30, scale: 0.85, autoAlpha: 0, duration: 0.7, ease: 'power3.in' }, 0);
        }
      });

      // after the intro: let the heavy parts of the page build, leave when they are ready
      const afterIntro = () => {
        if (cancelled) return;
        markIntroDone();
        q('.pl-float').classList.add('is-idle');
        // two frames later, so anything that starts on "intro done" has registered its hold
        requestAnimationFrame(() => requestAnimationFrame(() => { unFree = onLoaderFree(leave); }));
        cap = setTimeout(leave, MAX_WAIT);
      };

      if (reduced) {
        gsap.set(q('.pl-logo'), { autoAlpha: 1 });
        gsap.delayedCall(0.3, afterIntro);
        return;
      }

      const LAND = 0.72; // the moment the spoon first touches down
      const tl = gsap.timeline({ onComplete: afterIntro, paused: true });
      tl.from(q('.pl-dim'), { autoAlpha: 0, duration: 0.6, ease: 'power2.out' }, 0)
        .from(q('.pl-glow'), { scale: 0.2, autoAlpha: 0, duration: 1.2, ease: 'expo.out' }, 0.05)
        .set(q('.pl-logo'), { autoAlpha: 1 }, 0.1)
        .from(q('.pl-sp'), { xPercent: -45, autoAlpha: 0, filter: 'blur(8px)', duration: 0.9, ease: 'expo.out' }, 0.12)
        .from(q('.pl-nly'), { xPercent: 45, autoAlpha: 0, filter: 'blur(8px)', duration: 0.9, ease: 'expo.out' }, 0.22)
        .from(q('.pl-oo'), { yPercent: -130, autoAlpha: 0, duration: 1.1, ease: 'bounce.out' }, 0.32)
        .from(q('.pl-oo'), { rotate: -16, transformOrigin: '42% 72%', duration: 1.4, ease: 'elastic.out(1, 0.4)' }, 0.32)
        // impact: SP and NLY get nudged outwards, rings ripple, dots burst
        .to(q('.pl-sp'), { x: -6, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, LAND)
        .to(q('.pl-nly'), { x: 6, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, LAND)
        .fromTo(qa('.pl-ring'), { scale: 0.15, autoAlpha: 0.9 }, { scale: (i) => 1.6 + i * 0.5, autoAlpha: 0, duration: 1.3, ease: 'power2.out', stagger: 0.12 }, LAND)
        .fromTo(qa('.pl-spark'), { x: 0, y: 0, scale: 1, autoAlpha: 1 }, {
          x: (i) => Math.cos((i / SPARKS) * Math.PI * 2) * (90 + (i % 3) * 45),
          y: (i) => Math.sin((i / SPARKS) * Math.PI * 2) * (60 + (i % 3) * 30) - 10,
          scale: 0, autoAlpha: 0.2, duration: 1.1, ease: 'expo.out',
        }, LAND)
        .fromTo(q('.pl-tag'), { clipPath: 'inset(79% 100% 0% 0%)' }, { clipPath: 'inset(79% 0% 0% 0%)', duration: 0.9, ease: 'power2.inOut' }, 1.1)
        .from(q('.pl-tm'), { scale: 0, transformOrigin: '94.5% 27%', duration: 0.6, ease: 'back.out(3)' }, 1.5)
        .fromTo(q('.pl-shine'), { backgroundPosition: '150% 0%' }, { backgroundPosition: '-50% 0%', duration: 1.1, ease: 'power2.inOut' }, 1.55)
        .from(q('.pl-dots'), { autoAlpha: 0, y: 12, duration: 0.5, ease: 'power3.out' }, 1.7);

      // Start only once the browser has room to breathe: the logo picture is decoded and the first
      // render of the page (React, fonts, images) is over. Until then the dim is already on screen.
      // While the intro plays, a slow frame slows the animation down instead of making it skip ahead.
      gsap.ticker.lagSmoothing(200, 33);
      const img = q('.pl-piece');
      const decoded = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      const idle = new Promise((res) => {
        if ('requestIdleCallback' in window) window.requestIdleCallback(res, { timeout: 700 });
        else setTimeout(res, 250);
      });
      const fonts = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 700))]) : Promise.resolve();
      Promise.all([decoded, idle, fonts]).then(() => {
        if (cancelled || gone) return;
        requestAnimationFrame(() => { if (cancelled) return; gsap.ticker.lagSmoothing(200, 33); tl.play(); });
      });
    }, el);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(cap);
      unFree();
      ctx.revert();
    };
  }, []); // eslint-disable-line

  if (!visible) return null;
  return (
    <div className="preloader" ref={ref} role="status" aria-label="Loading">
      <div className="pl-dim" aria-hidden="true" />
      <div className="pl-center">
        <span className="pl-glow" aria-hidden="true" />
        <div className="pl-float">
          <div className="pl-logo" aria-label={siteName}>
            <span className="pl-burst" aria-hidden="true">
              {BRAND.map((c) => <i key={c} className="pl-ring" style={{ '--c': c }} />)}
              {Array.from({ length: SPARKS }, (_, i) => <i key={i} className="pl-spark" style={{ '--c': BRAND[i % 3] }} />)}
            </span>
            {PIECES.map((p) => (
              <img key={p.key} className={`pl-piece pl-${p.key}${p.dark ? ' pl-dark' : ''}`} src="/logo.png" alt="" style={{ clipPath: p.clip }} draggable="false" />
            ))}
            <span className="pl-shine" aria-hidden="true" />
          </div>
        </div>
        <div className="pl-dots" aria-hidden="true">
          <i className="pl-dot" /><i className="pl-dot" /><i className="pl-dot" />
        </div>
      </div>
    </div>
  );
}
