import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getLenis } from '../smooth-scroll/LenisScroll';
import { holdLoader } from '../../components/loader/loaderState';

gsap.registerPlugin(ScrollTrigger);

// Home page scroll story: one fixed green stage, every scene driven by one scroll timeline.
// 0 hero (full-screen photo) · 1 about · 2 paper cutlery · 3 paper cups · 4 bagasse.
// Scenes 1-4 show their photos (Admin -> Settings -> Home Page) beside the text.
// ST = scroll position (in screens) where each scene is centred, END = scroll length of the story.
const ST = [0, 1.4, 2.8, 4.2, 5.6];
const END = 7;
const NAMES = ['hero', 'about', 'cutlery', 'cups', 'bagasse'];

//  scenes   = 5 items -> { title, text, eyebrow?, chips?, points?, color?, images?, link? }
//  words    = big background words: [site name, cutlery, cups, bagasse]
//  children = everything after the story. It slides in over the last screen.
export default function ScrollStory({ scenes, words, heroCta, heroImage, heroImageMobile, onContact, onOpen, children }) {
  const root = useRef(null);
  const story = useRef(null);
  const bg = useRef(null);
  const photo = useRef(null);
  const after = useRef(null);
  const jumpRef = useRef(null);
  const [mode] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'static' : 'anim'));

  useEffect(() => {
    const release = holdLoader();
    const rootEl = root.current;
    const RM = mode === 'static';
    const MQ = window.matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');

    // stage shades come from Admin -> Theme & Fonts (--forest): about / cutlery / cups / bagasse
    const forest = getComputedStyle(document.documentElement).getPropertyValue('--forest').trim() || '#0F3D24';
    const STAGE = [forest, `color-mix(in srgb, ${forest} 60%, #0A3A4A)`, `color-mix(in srgb, ${forest} 60%, #2A4A12)`, `color-mix(in srgb, ${forest} 80%, #000)`];

    // ---------- sizing (stable on phones: ignores address-bar height jumps) ----------
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:100lvh;visibility:hidden;pointer-events:none';
    rootEl.appendChild(probe);
    let W = 0; let H = 0; let alive = true;
    const rs = (force) => {
      const w = window.innerWidth; const nh = Math.max(probe.offsetHeight || 0, window.innerHeight);
      if (!force && w === W && Math.abs(nh - H) < 150) return;
      W = w; H = nh;
      rootEl.style.setProperty('--lh', `${H}px`);
      if (story.current && !RM) story.current.style.height = `${END * H}px`;
      if (MQ.matches) {
        // phones / portrait: the photos fill the space between the navbar and the tallest text card
        const nav = document.querySelector('.sx-nav');
        const top = nav ? nav.offsetTop + nav.offsetHeight + 12 : 84;
        let card = 0;
        rootEl.querySelectorAll('.hs-t:not([data-s="hero"])').forEach((t) => {
          card = Math.max(card, t.offsetHeight + (parseFloat(getComputedStyle(t).bottom) || 0));
        });
        const bottom = Math.max(top + 160, H - card - 12);
        rootEl.style.setProperty('--free-top', `${Math.round(top)}px`);
        rootEl.style.setProperty('--free-h', `${Math.round(bottom - top)}px`);
        rootEl.style.setProperty('--free-mid', `${Math.round((top + bottom) / 2)}px`);
      }
    };
    const onResize = () => rs();
    const onOrient = () => setTimeout(() => alive && rs(true), 250);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrient);
    rs(true);
    // the text cards change height when the settings arrive or the fonts load: measure again
    let fitT = 0;
    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => { clearTimeout(fitT); fitT = setTimeout(() => alive && rs(true), 120); })
      : null;
    if (ro) rootEl.querySelectorAll('.hs-t').forEach((t) => ro.observe(t));

    // buttons jump to the exact scroll point where that scene is centred
    const GO = { hero: 0, about: ST[1], cutlery: ST[2], cups: ST[3], bagasse: ST[4], after: END };
    jumpRef.current = (name) => {
      if (RM) { rootEl.querySelector(`[data-s="${name}"]`)?.scrollIntoView({ behavior: 'smooth' }); return; }
      const y = (GO[name] || 0) * H;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    };

    let ctx;
    if (!RM) {
      ctx = gsap.context(() => {
        // ONE master timeline: unit = one screen of scroll
        const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: story.current, start: 'top top', end: 'bottom top', scrub: 0.7, invalidateOnRefresh: true } });
        const to = (o, t, d, v, e) => tl.to(o, Object.assign({ duration: d, ease: e || 'power2.inOut' }, v), t);

        // stage colour per scene
        gsap.set(bg.current, { backgroundColor: STAGE[0] });
        [[2, STAGE[1]], [3, STAGE[2]], [4, STAGE[3]]].forEach(([i, c]) => to(bg.current, ST[i] - 1, 0.8, { backgroundColor: c }, 'none'));

        // hero photo fades away as you scroll
        if (photo.current) to(photo.current, 0.3, 0.55, { autoAlpha: 0 }, 'none');

        // oversized words behind the photos
        const ws = rootEl.querySelectorAll('.hs-bigw span');
        gsap.set(ws, { yPercent: -50, xPercent: 22 });
        gsap.set(ws[0], { opacity: 1 });
        [[0, 0, 2.4], [1, 1.95, 1.75], [2, 3.35, 1.75], [3, 4.75, END - 4.75]].forEach(([i, t, Ln]) => {
          if (!ws[i]) return;
          to(ws[i], t, Ln, { xPercent: -55 }, 'none');
          if (i) to(ws[i], t, 0.4, { opacity: 1 }, 'none');
          to(ws[i], t + Ln - 0.4, 0.4, { opacity: 0 }, 'none');
        });

        // text: fades in just before its scene is centred, holds, lifts away (the last one stays)
        const tx = [...rootEl.querySelectorAll('.hs-t')];
        gsap.set(tx, { autoAlpha: 0, y: 40 });
        gsap.set(tx[0], { autoAlpha: 1, y: 0 });
        tx.forEach((t, i) => {
          if (i) tl.fromTo(t, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out', immediateRender: false }, ST[i] - 0.45);
          if (i < tx.length - 1) tl.to(t, { autoAlpha: 0, y: -40, duration: 0.25, ease: 'power2.in' }, i ? ST[i] + 0.4 : 0.5);
        });

        // photos: rise in with the text, slow zoom while on screen, lift away (the last one stays)
        rootEl.querySelectorAll('.hs-shot').forEach((el) => {
          const i = NAMES.indexOf(el.dataset.s);
          gsap.set(el, { autoAlpha: 0, y: 70, scale: 0.94 });
          tl.to(el, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' }, ST[i] - 0.6);
          tl.fromTo(el.querySelectorAll('img'), { scale: 1.08 }, { scale: 1, duration: 1.2, ease: 'none', immediateRender: false }, ST[i] - 0.6);
          if (i < NAMES.length - 1) tl.to(el, { autoAlpha: 0, y: -70, scale: 0.96, duration: 0.3, ease: 'power2.in' }, ST[i] + 0.45);
        });
        tl.to({}, { duration: 0.01 }, END - 0.01);

        // hand-over: while the next section slides up, the stage folds back into a rounded card and dims
        gsap.fromTo(rootEl, { '--out': 0 }, { '--out': 1, ease: 'none', scrollTrigger: { trigger: after.current, start: 'top bottom', end: 'top 10%', scrub: true } });
      }, rootEl);
    }
    ScrollTrigger.refresh();
    const rel = requestAnimationFrame(() => requestAnimationFrame(release));

    return () => {
      cancelAnimationFrame(rel);
      release();
      alive = false;
      jumpRef.current = null;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrient);
      if (ro) ro.disconnect();
      clearTimeout(fitT);
      if (ctx) ctx.revert();
      probe.remove();
    };
  }, []); // eslint-disable-line

  const jump = (name) => () => jumpRef.current?.(name);

  const renderScene = (s, i) => (
    <div className={`hs-t ${s.color ? 'c' : ''}`} key={NAMES[i]} data-s={NAMES[i]} style={s.color ? { '--c': s.color } : undefined}>
      {s.eyebrow ? <span className="hs-eye">{s.eyebrow}</span> : <div className="hs-bar" />}
      {i === 0 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
      {s.text && <p>{s.text}</p>}
      {s.points && s.points.length > 0 && <ul className="hs-pts">{s.points.slice(0, 4).map((p) => <li key={p}>{p}</li>)}</ul>}
      {s.chips && s.chips.length > 0 && <div className="hs-chips">{s.chips.map((c) => <span key={c}>{c}</span>)}</div>}
      {i >= 2 && (
        <div className="hs-btns">
          <button type="button" className="hbtn hbtn-p" onClick={() => onOpen(s.link)}>View products <span aria-hidden="true">→</span></button>
        </div>
      )}
      {i === 0 && (
        <div className="hs-btns">
          <button type="button" className="hbtn hbtn-p" onClick={jump('cutlery')}>{heroCta}</button>
          <button type="button" className="hbtn" onClick={onContact}>Contact Us</button>
        </div>
      )}
    </div>
  );

  // photos: 1 = one big photo, 2 = side by side, 3-5 = the first big + the rest in a grid
  const renderShot = (s, i) => {
    const list = (s.images || []).slice(0, 5);
    if (i < 1 || !list.length) return null;
    return (
      <div className="hs-shot" key={NAMES[i]} data-s={NAMES[i]} aria-hidden="true">
        <div className="hs-grid" data-n={list.length}>
          {list.map((src, k) => <figure key={src + k} className={k === 0 ? 'is-main' : undefined}><img src={src} alt="" decoding="async" /></figure>)}
        </div>
      </div>
    );
  };

  return (
    <div ref={root} className={`hs ${mode}${heroImage ? ' has-photo' : ''}`}>
      <div className="hs-bg" ref={bg} />
      <div className="hs-bigw" aria-hidden="true">{words.map((w, i) => <span key={i}>{w}</span>)}</div>
      {heroImage && <div className="hs-photo" ref={photo} aria-hidden="true"><picture>{heroImageMobile && <source media="(max-width: 760px)" srcSet={heroImageMobile} />}<img src={heroImage} alt="" fetchpriority="high" /></picture></div>}
      <div className="hs-shots">{scenes.map(renderShot)}</div>
      <div className="hs-texts">{scenes.map(renderScene)}</div>
      <div className="hs-veil" aria-hidden="true" />
      <div className="hs-story" ref={story} aria-hidden="true" />
      <div className="hs-after" ref={after}>{children}</div>
    </div>
  );
}
