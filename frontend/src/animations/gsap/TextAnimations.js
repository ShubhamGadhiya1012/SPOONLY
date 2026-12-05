import gsap from 'gsap';

// Wraps every word in a mask so it can slide up from below
export function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w) => `<span class="word-mask"><span class="word-inner">${w}</span></span>`).join(' ');
  return el.querySelectorAll('.word-inner');
}

export function revealHeading(el, { delay = 0 } = {}) {
  if (!el) return null;
  const inner = splitWords(el);
  return gsap.from(inner, { yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.07, delay });
}
