import { useEffect, useState } from 'react';
import Container from '../../components/common/Container';
import PageHero from '../../components/common/PageHero';
import BlogCard from '../../components/cards/BlogCard';
import useBlogs from '../../hooks/useBlogs';

export default function Blog() {
  const [page, setPage] = useState(1);
  useEffect(() => { document.title = 'Blog | Spoonly'; }, []);
  const { blogs, meta, loading, error } = useBlogs({ page, limit: 9 });

  return (
    <>
      <PageHero title="Blog" subtitle="Guides, ideas and news on eco friendly tableware and dining." />
      <section className="page-body">
        <Container>
          {loading ? <p className="state-text">Loading articles…</p>
            : error ? <p className="state-text">Could not load articles. Please make sure the server is running.</p>
            : blogs.length === 0 ? <p className="state-text">No articles yet.</p>
            : (
              <>
                {page === 1 && <BlogCard blog={blogs[0]} featured />}
                {(page === 1 ? blogs.slice(1) : blogs).length > 0 && (
                  <div className="grid grid-3 blog-grid">{(page === 1 ? blogs.slice(1) : blogs).map((b) => <BlogCard key={b.id} blog={b} />)}</div>
                )}
              </>
            )}

          {meta && meta.pages > 1 && (
            <div className="pager">
              <button type="button" className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {meta.page} of {meta.pages}</span>
              <button type="button" className="btn btn-ghost" disabled={page >= meta.pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
