import { useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Fade + slide up every [data-reveal] element when it enters the screen
export function revealOnScroll(scope = document, selector = '[data-reveal]') {
  gsap.utils.toArray(selector, scope).forEach((el) => {
    gsap.fromTo(
      el,
      { y: 36, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    );
  });
}

// Slow parallax on [data-parallax="0.2"] elements
export function parallax(scope = document, selector = '[data-parallax]') {
  gsap.utils.toArray(selector, scope).forEach((el) => {
    const speed = parseFloat(el.dataset.parallax) || 0.15;
    gsap.to(el, {
      yPercent: -100 * speed, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

export { gsap, ScrollTrigger };

// React helper: useReveal(ref, [deps]) in a page component.
// Runs again when a dependency changes (e.g. a section that appears after data has loaded).
export function useReveal(ref, deps = []) {
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      revealOnScroll(ref.current);
      parallax(ref.current);
    }, ref);
    return () => ctx.revert();
  }, deps); // eslint-disable-line

  // content loaded from the API changes the page height -> recalculate trigger positions
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => clearTimeout(t);
  }, deps); // eslint-disable-line
}
