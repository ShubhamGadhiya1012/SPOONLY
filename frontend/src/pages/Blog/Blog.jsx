import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Container from '../../components/common/Container';
import BlogCard from '../../components/cards/BlogCard';
import useBlogs from '../../hooks/useBlogs';
import { gsap, ScrollTrigger } from '../../animations/gsap/ScrollAnimations';
import { onLoaderDone } from '../../components/loader/loaderState';
import { getLenis } from '../../animations/smooth-scroll/LenisScroll';
import '../../styles/blog.css';

// Blog ("The Journal").
//   1. compact editorial hero: eyebrow, large title, intro + a search field
//   2. cover story: the newest article as one large card (page 1 only)
//   3. a slim ribbon of topics that slides sideways with the scroll
//   4. the rest of the articles in a tight 3-column grid
// Motion: the hero plays once the loading screen has left; the cover story and every card rise out of
// depth (tilted back in 3D) tied to the scroll position; cards lean towards the mouse on desktop.
const TOPICS = ['Sustainable dining', 'Compostable cutlery', 'Catering guides', 'Plastic free events', 'Product news', 'Hospitality'];

export default function Blog() {
  const root = useRef(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => { document.title = 'Blog | Spoonly'; }, []);
  // search runs on the server (all articles), a moment after typing stops
  useEffect(() => {
    const t = setTimeout(() => { setSearch(q.trim()); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [q]);
  const { blogs: list, meta, loading, error } = useBlogs(search ? { page, limit: 9, search } : { page, limit: 9 });

  const showFeatured = page === 1 && !search && list.length > 0;
  const featured = showFeatured ? list[0] : null;
  const rest = showFeatured ? list.slice(1) : list;

  const goPage = (p) => {
    setPage(p);
    const top = root.current?.querySelector('.bl-list')?.getBoundingClientRect().top ?? 0;
    const y = window.scrollY + top - 120;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  // ----- hero intro + scroll-away (once) -----
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let un = () => {};
    const ctx = gsap.context(() => {
      const s = gsap.utils.selector(el);
      const tl = gsap.timeline({ paused: true });
      tl.from(s('.bl-hero .bl-line > span'), { yPercent: 110, rotateX: -60, opacity: 0, transformPerspective: 900, transformOrigin: '50% 100%', duration: 1.3, ease: 'expo.out', stagger: 0.09 })
        .from(s('.bl-hero [data-hero-in]'), { y: 26, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.35)
        .from(s('.bl-hero-rule'), { scaleX: 0, transformOrigin: '0 50%', duration: 1.2, ease: 'expo.out' }, 0.2);
      un = onLoaderDone(() => tl.play());

      gsap.to(s('.bl-hero-inner'), {
        y: -70, rotateX: 14, scale: 0.94, opacity: 0.25, transformPerspective: 1200, transformOrigin: '50% 0%', ease: 'none',
        scrollTrigger: { trigger: s('.bl-hero')[0], start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(s('.bl-ribbon-track'), {
        xPercent: -35, ease: 'none',
        scrollTrigger: { trigger: s('.bl-ribbon')[0], start: 'top bottom', end: 'bottom top', scrub: 0.8 },
      });
    }, el);
    return () => { un(); ctx.revert(); };
  }, []);

  // ----- cards: rebuilt whenever a new set of articles is on screen -----
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || loading || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      const s = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      const cover = s('.bl-slot.is-featured')[0];
      if (cover) {
        gsap.fromTo(cover,
          { rotateX: 26, y: 120, scale: 0.86, opacity: 0, transformPerspective: 1400, transformOrigin: '50% 100%' },
          { rotateX: 0, y: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: cover, start: 'top 100%', end: 'top 45%', scrub: 0.7 } });
        gsap.fromTo(s('.bl-slot.is-featured .bl-media img'), { scale: 1.18, yPercent: -6 },
          { scale: 1.02, yPercent: 6, ease: 'none', scrollTrigger: { trigger: cover, start: 'top bottom', end: 'bottom top', scrub: true } });
      }

      const cards = s('.bl-grid .bl-slot');
      mm.add('(min-width: 1181px)', () => {
        cards.forEach((c, i) => {
          const col = i % 4; // the outer columns swing in from their own side
          gsap.fromTo(c,
            { rotateX: -30, rotateY: (col - 1.5) * -10, y: 80, z: -140, opacity: 0, transformPerspective: 1100, transformOrigin: '50% 0%' },
            { rotateX: 0, rotateY: 0, y: 0, z: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top 102%', end: 'top 62%', scrub: 0.6 } });
        });
      });
      mm.add('(max-width: 1180px)', () => {
        cards.forEach((c) => {
          gsap.fromTo(c,
            { rotateX: -22, y: 44, opacity: 0, transformPerspective: 900, transformOrigin: '50% 0%' },
            { rotateX: 0, y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top 100%', end: 'top 78%', scrub: 0.5 } });
        });
      });
    }, el);
    const t = setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => { clearTimeout(t); ctx.revert(); };
  }, [loading, list]);

  return (
    <div className="bl" ref={root}>
      <section className="bl-hero">
        <Container>
          <div className="bl-hero-inner">
            <div className="bl-hero-top" data-hero-in>
              <span className="bl-eyebrow">The Spoonly Journal</span>
              <span className="bl-issue">{meta?.total ? `${meta.total} stories` : 'Stories & guides'}</span>
            </div>
            <h1 className="bl-title">
              <span className="bl-line"><span>Notes on</span></span>
              <span className="bl-line"><span><em>mindful</em> dining.</span></span>
            </h1>
            <span className="bl-hero-rule" aria-hidden="true" />
            <div className="bl-hero-foot">
              <p data-hero-in>Guides, ideas and news on eco friendly tableware, from the kitchen to the banquet table.</p>
              <label className="bl-search" data-hero-in>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" aria-label="Search articles" />
              </label>
            </div>
          </div>
        </Container>
      </section>

      <section className="bl-list">
        <Container>
          {loading ? (
            <div className="bl-skeleton" aria-label="Loading articles">
              <div className="sk sk-cover" />
              <div className="bl-grid">{[0, 1, 2, 3].map((i) => <div key={i} className="sk sk-card" />)}</div>
            </div>
          ) : error ? <p className="state-text">Could not load articles. Please make sure the server is running.</p>
            : list.length === 0 ? <p className="state-text">{search ? `No articles match “${search}”.` : 'No articles yet.'}</p>
            : (
              <>
                {featured && <BlogCard blog={featured} featured />}
                {featured && rest.length > 0 && (
                  <div className="bl-ribbon" aria-hidden="true">
                    <div className="bl-ribbon-track">
                      {[...TOPICS, ...TOPICS, ...TOPICS].map((t, i) => <span key={i}>{t}</span>)}
                    </div>
                  </div>
                )}
                {rest.length > 0 && (
                  <>
                    <div className="bl-sub">
                      <h2>{featured ? 'Latest stories' : search ? 'Results' : 'Stories'}</h2>
                      <span>{search && meta ? meta.total : rest.length} {(search && meta ? meta.total : rest.length) === 1 ? 'article' : 'articles'}</span>
                    </div>
                    <div className="bl-grid">
                      {rest.map((b, i) => <BlogCard key={b.id} blog={b} index={(page - 1) * 9 + i + (featured ? 2 : 1)} />)}
                    </div>
                  </>
                )}
              </>
            )}

          {meta && meta.pages > 1 && (
            <nav className="bl-pager" aria-label="Pages">
              <button type="button" disabled={page <= 1} onClick={() => goPage(page - 1)} aria-label="Previous page">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              {Array.from({ length: meta.pages }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" className={n === page ? 'active' : ''} onClick={() => goPage(n)} aria-current={n === page ? 'page' : undefined}>
                  {String(n).padStart(2, '0')}
                </button>
              ))}
              <button type="button" disabled={page >= meta.pages} onClick={() => goPage(page + 1)} aria-label="Next page">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 6l6 6-6 6" /></svg>
              </button>
            </nav>
          )}
        </Container>
      </section>
    </div>
  );
}
