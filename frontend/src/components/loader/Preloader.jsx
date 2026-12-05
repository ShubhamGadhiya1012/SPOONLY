import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSite } from '../../context/SiteContext';
import { getLenis } from '../../animations/smooth-scroll/LenisScroll';
import { isLoaderDone, markIntroDone, markLoaderDone, onLoaderFree } from './loaderState';

gsap.registerPlugin(ScrollTrigger);

// Loading screen, played on every full page load (first open and every refresh).
// No separate plain screen: the website itself stays behind, dimmed and blurred, and the logo plays on top.
//   1. the dim fades in
//   2. "SP", the spoon "OO" and "NLY" rise in one after the other, out of a soft blur, left to right;
//      the spoon settles with a small tilt
//   3. "Smart Way to Eat...." is wiped in, the TM appears, a shine runs across the logo
//   4. a thin brand-colour line draws in under the logo; while the page finishes building behind it,
//      a light runs along that line and the logo floats gently (pure CSS, so it keeps moving even
//      while the browser is busy)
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
        tl.to(q('.pl-line'), { scaleX: 0, autoAlpha: 0, duration: 0.5, ease: 'power3.in' }, 0)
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
        gsap.set([q('.pl-logo'), q('.pl-line')], { autoAlpha: 1 });
        gsap.delayedCall(0.3, afterIntro);
        return;
      }

      const rise = { yPercent: 18, autoAlpha: 0, filter: 'blur(12px)', duration: 1.1, ease: 'expo.out' };
      const tl = gsap.timeline({ onComplete: afterIntro, paused: true });
      tl.from(q('.pl-dim'), { autoAlpha: 0, duration: 0.7, ease: 'power2.out' }, 0)
        .set(q('.pl-logo'), { autoAlpha: 1 }, 0.15)
        .from(q('.pl-logo'), { scale: 0.94, duration: 2, ease: 'expo.out' }, 0.15)
        .from(q('.pl-sp'), rise, 0.2)
        .from(q('.pl-oo'), { ...rise, yPercent: -22 }, 0.34)
        .from(q('.pl-oo'), { rotate: -10, transformOrigin: '42% 72%', duration: 1.3, ease: 'power3.out' }, 0.34)
        .from(q('.pl-nly'), rise, 0.48)
        .fromTo(q('.pl-tag'), { clipPath: 'inset(79% 100% 0% 0%)' }, { clipPath: 'inset(79% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut' }, 0.95)
        .from(q('.pl-tm'), { autoAlpha: 0, scale: 0.4, transformOrigin: '94.5% 27%', duration: 0.6, ease: 'back.out(1.7)' }, 1.3)
        .fromTo(q('.pl-shine'), { backgroundPosition: '150% 0%' }, { backgroundPosition: '-50% 0%', duration: 1.2, ease: 'power2.inOut' }, 1.35)
        .fromTo(q('.pl-line'), { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 0.9, duration: 0.9, ease: 'expo.inOut' }, 1.15);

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
        <div className="pl-float">
          <div className="pl-logo" aria-label={siteName}>
            {PIECES.map((p) => (
              <img key={p.key} className={`pl-piece pl-${p.key}${p.dark ? ' pl-dark' : ''}`} src="/logo.png" alt="" style={{ clipPath: p.clip }} draggable="false" />
            ))}
            <span className="pl-shine" aria-hidden="true" />
          </div>
        </div>
        <span className="pl-line" aria-hidden="true" />
      </div>
    </div>
  );
}
