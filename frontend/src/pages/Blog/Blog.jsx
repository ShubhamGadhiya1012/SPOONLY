import { useEffect, useState } from 'react';
import Container from '../../components/common/Container';
import BlogCard from '../../components/cards/BlogCard';
import useBlogs from '../../hooks/useBlogs';
import '../../styles/blogx.css';

// Blog list: compact dark header with search, one wide cover story, then a 3-column grid.
export default function Blog() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => { document.title = 'Blog | Spoonly'; }, []);
  useEffect(() => {
    const t = setTimeout(() => { setSearch(q.trim()); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [q]);
  const { blogs: list, meta, loading, error } = useBlogs(search ? { page, limit: 10, search } : { page, limit: 10 });

  const showFeatured = page === 1 && !search && list.length > 0;
  const featured = showFeatured ? list[0] : null;
  const rest = showFeatured ? list.slice(1) : list;
  const go = (p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <>
      <section className="pr-hero">
        <span className="pr-rings" aria-hidden="true" />
        <Container>
          <div className="pr-hero-in">
            <div>
              <span className="pr-eyebrow">The Spoonly Journal{meta?.total ? ` · ${meta.total} stories` : ''}</span>
              <h1>Notes on <em>mindful</em> dining.</h1>
              <p>Guides, ideas and news on eco friendly tableware, from the kitchen to the banquet table.</p>
            </div>
            <label className="pr-search">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles…" aria-label="Search articles" />
            </label>
          </div>
        </Container>
      </section>

      <section className="bx-body-wrap">
        <Container>
          {loading ? (
            <div className="bx-grid">{Array.from({ length: 6 }, (_, i) => <div key={i} className="pr-skel" style={{ '--i': i }} />)}</div>
          ) : error ? <p className="pr-empty">Could not load articles. Please make sure the server is running.</p>
            : list.length === 0 ? <div className="pr-empty"><b>{search ? 'No articles found' : 'No articles yet'}</b>{search && <span>Nothing matches “{search}”.</span>}</div>
            : (
              <div key={`${page}-${search}`}>
                {featured && <div className="bx-cell bx-cell-feat"><BlogCard blog={featured} featured /></div>}
                {rest.length > 0 && (
                  <>
                    <div className="pr-meta">
                      <h2>{featured ? 'Latest stories' : search ? 'Results' : 'Stories'}</h2>
                      <span>{search && meta ? meta.total : rest.length} {(search && meta ? meta.total : rest.length) === 1 ? 'article' : 'articles'}</span>
                    </div>
                    <div className="bx-grid">
                      {rest.map((b, i) => <div key={b.id} className="bx-cell" style={{ '--i': i }}><BlogCard blog={b} /></div>)}
                    </div>
                  </>
                )}
              </div>
            )}

          {meta && meta.pages > 1 && (
            <nav className="pr-pager" aria-label="Pages">
              <button type="button" disabled={page <= 1} onClick={() => go(page - 1)}>← Prev</button>
              <span><b>{String(meta.page).padStart(2, '0')}</b> / {String(meta.pages).padStart(2, '0')}</span>
              <button type="button" disabled={page >= meta.pages} onClick={() => go(page + 1)}>Next →</button>
            </nav>
          )}
        </Container>
      </section>
    </>
  );
}
