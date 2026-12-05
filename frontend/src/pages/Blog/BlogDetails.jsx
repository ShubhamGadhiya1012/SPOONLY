import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from '../../components/common/Container';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import BlogCard, { readTime } from '../../components/cards/BlogCard';
import blogService from '../../services/blogService';
import { gsap, ScrollTrigger } from '../../animations/gsap/ScrollAnimations';
import { assetUrl, formatDate, initials } from '../../utils/helpers';
import '../../styles/blog.css';

// One article.
//   header (title, author, date, read time) -> cover photo that unfolds out of a 3D tilt as you scroll
//   -> the text in a narrow reading column with a drop cap -> "Keep reading" cards.
// A thin bar on the left/top shows how far through the article you are.
export default function BlogDetails() {
  const { slug } = useParams();
  const root = useRef(null);
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [state, setState] = useState('loading');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setState('loading');
    blogService.getBySlug(slug)
      .then((b) => { setBlog(b); setState('ok'); document.title = `${b.title} | Spoonly`; })
      .catch(() => setState('missing'));
    blogService.getRelated(slug).then(setRelated).catch(() => setRelated([]));
  }, [slug]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || state !== 'ok') return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const s = gsap.utils.selector(el);
      // reading progress (kept even with reduced motion: it is information, not decoration)
      gsap.fromTo(s('.ar-progress span'), { scaleX: 0 }, {
        scaleX: 1, ease: 'none', scrollTrigger: { trigger: s('.ar-text')[0], start: 'top 70%', end: 'bottom 70%', scrub: true },
      });
      if (reduce) return;

      gsap.from(s('.ar-head > *'), { y: 40, rotateX: -40, opacity: 0, transformPerspective: 900, transformOrigin: '50% 100%', duration: 1.1, ease: 'expo.out', stagger: 0.07 });

      const cover = s('.ar-cover')[0];
      if (cover) {
        gsap.fromTo(cover,
          { rotateX: 30, scale: 0.82, y: 60, transformPerspective: 1600, transformOrigin: '50% 100%' },
          { rotateX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: cover, start: 'top 95%', end: 'top 25%', scrub: 0.7 } });
        gsap.fromTo(s('.ar-cover img'), { scale: 1.2 }, {
          scale: 1, ease: 'none', scrollTrigger: { trigger: cover, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }
      s('[data-bl3d]').forEach((c) => {
        gsap.fromTo(c,
          { rotateX: -30, y: 80, opacity: 0, transformPerspective: 1000, transformOrigin: '50% 0%' },
          { rotateX: 0, y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top 100%', end: 'top 65%', scrub: 0.6 } });
      });
    }, el);
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => { clearTimeout(t); ctx.revert(); };
  }, [state, blog, related]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: blog.title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch { /* closed the share sheet */ }
  };

  if (state === 'loading') {
    return (
      <section className="bl ar"><Container narrow>
        <div className="bl-skeleton"><div className="sk" style={{ height: 22, width: 140 }} /><div className="sk" style={{ height: 120, marginTop: 18 }} /><div className="sk sk-cover" style={{ marginTop: 30 }} /></div>
      </Container></section>
    );
  }
  if (state === 'missing') {
    return (
      <section className="not-found"><div>
        <h1>Article not found</h1>
        <PrimaryButton to="/blog">Back to blog</PrimaryButton>
      </div></section>
    );
  }

  const mins = readTime(blog);

  return (
    <div className="bl ar" ref={root}>
      <div className="ar-progress" aria-hidden="true"><span /></div>

      <article>
        <Container narrow>
          <header className="ar-head">
            <Link to="/blog" className="ar-back">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              The Journal
            </Link>
            <h1>{blog.title}</h1>
            {blog.excerpt && <p className="ar-lead">{blog.excerpt}</p>}
            <div className="ar-byline">
              <span className="ar-avatar" aria-hidden="true">{initials(blog.author || 'Spoonly')}</span>
              <div>
                <strong>{blog.author || 'Spoonly Journal'}</strong>
                <span>{formatDate(blog.created_at)}{mins ? ` · ${mins} min read` : ''}</span>
              </div>
              <button type="button" className="ar-share" onClick={share}>{copied ? 'Link copied' : 'Share'}</button>
            </div>
          </header>
        </Container>

        {blog.image && (
          <div className="ar-cover-wrap">
            <figure className="ar-cover"><img src={assetUrl(blog.image)} alt={blog.title} /></figure>
          </div>
        )}

        <Container narrow>
          <div className="ar-text">{blog.content}</div>
          <div className="ar-end">
            <span className="ar-end-rule" aria-hidden="true" />
            <Link to="/blog" className="ar-back">Back to all stories</Link>
          </div>
        </Container>
      </article>

      {related.length > 0 && (
        <section className="bl-list ar-related">
          <Container>
            <div className="bl-sub"><h2>Keep reading</h2><span>{related.length} more</span></div>
            <div className="bl-grid">{related.map((b) => <BlogCard key={b.id} blog={b} />)}</div>
          </Container>
        </section>
      )}
    </div>
  );
}
