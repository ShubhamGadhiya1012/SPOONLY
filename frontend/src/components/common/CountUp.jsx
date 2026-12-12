import { useEffect, useRef, useState } from 'react';

// Counts a number up from 0 when it scrolls into view: "500+" -> 0+ ... 500+.
// Used by the About page and the home page, so both show the same numbers (Admin -> Settings) in the same way.
// Any text around the number is kept ("₹2.5 Cr", "10+ yrs"); a value without a number is shown as it is.
const split = (v) => {
  const m = String(v ?? '').match(/^(\D*)([\d.,]+)(.*)$/);
  if (!m) return null;
  const raw = m[2].replace(/,/g, '');
  return { pre: m[1], num: parseFloat(raw), dec: (raw.split('.')[1] || '').length, comma: m[2].includes(','), post: m[3] };
};
const fmt = (p, v) => {
  const s = v.toFixed(p.dec);
  return `${p.pre}${p.comma ? Number(s).toLocaleString('en-IN', { minimumFractionDigits: p.dec }) : s}${p.post}`;
};

export default function CountUp({ value, duration = 2000, delay = 0 }) {
  const ref = useRef(null);
  const p = split(value);
  const [text, setText] = useState(() => (p ? fmt(p, 0) : String(value ?? '')));

  useEffect(() => {
    const q = split(value);
    if (!q) { setText(String(value ?? '')); return undefined; }
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (RM || !('IntersectionObserver' in window)) { setText(fmt(q, q.num)); return undefined; }
    setText(fmt(q, 0));
    let raf = 0; let t0 = 0; let to = 0;
    const step = (now) => {
      if (!t0) t0 = now;
      const k = Math.min(1, (now - t0) / duration);
      setText(fmt(q, q.num * (1 - Math.pow(1 - k, 3)))); // ease-out
      if (k < 1) raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      to = setTimeout(() => { raf = requestAnimationFrame(step); }, delay);
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => { io.disconnect(); clearTimeout(to); cancelAnimationFrame(raf); };
  }, [value, duration, delay]);

  return <span ref={ref} aria-label={String(value ?? '')}>{text}</span>;
}
