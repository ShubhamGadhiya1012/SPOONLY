import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from '../../components/common/Container';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import BlogCard, { readTime } from '../../components/cards/BlogCard';
import blogService from '../../services/blogService';
import { useSite } from '../../context/SiteContext';
import { parseArticle } from '../../utils/article';
import { assetUrl, formatDate, initials } from '../../utils/helpers';
import '../../styles/blogx.css';

// One article: compact dark header, cover photo that overlaps it, a reading column with a
// "In this article" rail, a short quote call-to-action and the related stories.
export default function BlogDetails() {
  const { slug } = useParams();
  const { waLink } = useSite();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [state, setState] = useState('loading');
  const [copied, setCopied] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    setState('loading');
    window.scrollTo(0, 0);
    blogService.getBySlug(slug)
      .then((b) => { setBlog(b); setState('ok'); document.title = `${b.title} | Spoonly`; })
      .catch(() => setState('missing'));
    blogService.getRelated(slug).then(setRelated).catch(() => setRelated([]));
  }, [slug]);

  const blocks = useMemo(() => parseArticle(blog?.content), [blog]);
  const heads = blocks.filter((b) => b.type === 'h');

  // reading progress + which heading is on screen
  useEffect(() => {
    if (state !== 'ok') return undefined;
    const bar = document.querySelector('.ax-progress span');
    const onScroll = () => {
      const body = document.querySelector('.ax-text');
      if (!body || !bar) return;
      const r = body.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      bar.style.transform = `scaleX(${p})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('.ax-text h2').forEach((h) => io.observe(h));
    return () => { window.removeEventListener('scroll', onScroll); io.disconnect(); };
  }, [state, blocks]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: blog.title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch { /* closed the share sheet */ }
  };

  if (state === 'loading') {
    return <section className="ax-top"><Container><div className="pr-skel" style={{ height: 170 }} /></Container></section>;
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
    <>
      <div className="ax-progress" aria-hidden="true"><span /></div>

      <header className="ax-top">
        <span className="pr-rings" aria-hidden="true" />
        <Container>
          <nav className="pdx-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link><i>/</i><Link to="/blog">Journal</Link>
            <Link to="/blog" className="pdx-back">← All stories</Link>
          </nav>
          <div className={`ax-hero ${blog.image ? 'has-img' : ''}`}>
          <div className="ax-head">
            <span className="pr-eyebrow">The Spoonly Journal</span>
            <h1>{blog.title}</h1>
            {blog.excerpt && <p>{blog.excerpt}</p>}
            <div className="ax-byline">
              <span className="ax-avatar" aria-hidden="true">{initials(blog.author || 'Spoonly')}</span>
              <div>
                <strong>{blog.author || 'Spoonly Journal'}</strong>
                <span>{formatDate(blog.created_at)}{mins ? ` · ${mins} min read` : ''}</span>
              </div>
              <button type="button" className="ax-share" onClick={share}>{copied ? 'Link copied' : 'Share'}</button>
            </div>
          </div>
          {blog.image && <figure className="ax-cover"><img src={assetUrl(blog.image)} alt={blog.title} /></figure>}
          </div>
        </Container>
      </header>

      <article className="ax-main">
        <Container>
          <div className="ax-layout">
            <aside className="ax-rail" aria-label="In this article">
              {heads.length > 1 && (
                <>
                  <small>In this article</small>
                  <ul>
                    {heads.map((h) => (
                      <li key={h.id}><a href={`#${h.id}`} className={active === h.id ? 'is-on' : ''}
                        onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{h.text}</a></li>
                    ))}
                  </ul>
                </>
              )}
            </aside>

            <div className="ax-text">
              {blocks.map((b, i) => {
                if (b.type === 'h') return <h2 key={i} id={b.id}>{b.text}</h2>;
                if (b.type === 'ol') return <ol key={i}>{b.items.map((t, k) => <li key={k}>{t}</li>)}</ol>;
                if (b.type === 'ul') return <ul key={i}>{b.items.map((t, k) => <li key={k}>{t}</li>)}</ul>;
                if (b.type === 'img') return <figure key={i} className="ax-fig"><img src={assetUrl(b.src)} alt={b.caption || blog.title} loading="lazy" />{b.caption && <figcaption>{b.caption}</figcaption>}</figure>;
                return <p key={i}>{b.text}</p>;
              })}

              <div className="ax-author">
                <span className="ax-avatar" aria-hidden="true">{initials(blog.author || 'Spoonly')}</span>
                <div><strong>{blog.author || 'Spoonly Journal'}</strong><span>Notes on eco friendly tableware, from the Spoonly team.</span></div>
              </div>
            </div>
          </div>

          <div className="ax-cta">
            <span className="pr-rings" aria-hidden="true" />
            <div>
              <span className="pr-eyebrow">Planning an order?</span>
              <h3>Get tableware for your menu or event.</h3>
              <p>Tell us what you need and we will send a quote within 24 hours.</p>
            </div>
            <div className="btns">
              <PrimaryButton href={waLink(`Hi SPOONLY, I read "${blog.title}" and would like a quote.`)} variant="wa">WhatsApp enquiry</PrimaryButton>
              <PrimaryButton to="/contact" variant="light">Send enquiry</PrimaryButton>
            </div>
          </div>
        </Container>
      </article>

      {related.length > 0 && (
        <section className="ar-related ax-related">
          <Container>
            <div className="pr-meta"><h2>Keep reading</h2><Link to="/blog" className="pdx-all">All stories →</Link></div>
            <div className="bx-grid">{related.map((b) => <BlogCard key={b.id} blog={b} />)}</div>
          </Container>
        </section>
      )}
    </>
  );
}
