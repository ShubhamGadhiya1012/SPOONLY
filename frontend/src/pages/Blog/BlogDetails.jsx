import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from '../../components/common/Container';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import BlogCard from '../../components/cards/BlogCard';
import blogService from '../../services/blogService';
import { assetUrl, formatDate } from '../../utils/helpers';

export default function BlogDetails() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [state, setState] = useState('loading');

  useEffect(() => {
    setState('loading');
    blogService.getBySlug(slug)
      .then((b) => { setBlog(b); setState('ok'); document.title = `${b.title} | Spoonly`; })
      .catch(() => setState('missing'));
    blogService.getRelated(slug).then(setRelated).catch(() => setRelated([]));
  }, [slug]);

  if (state === 'loading') return <section className="article"><Container><p className="state-text">Loading…</p></Container></section>;
  if (state === 'missing') {
    return (
      <section className="not-found"><div>
        <h1>Article not found</h1>
        <PrimaryButton to="/blog">Back to blog</PrimaryButton>
      </div></section>
    );
  }

  return (
    <>
      <article className="article page-body">
        <Container narrow>
          <p className="crumbs"><Link to="/blog">Blog</Link> / Article</p>
          <h1>{blog.title}</h1>
          <p className="meta">{blog.author ? `By ${blog.author} · ` : ''}{formatDate(blog.created_at)}</p>
          {blog.image && <div className="article-cover"><img src={assetUrl(blog.image)} alt={blog.title} /></div>}
          <div className="prose">{blog.content}</div>
        </Container>
      </article>

      {related.length > 0 && (
        <section className="page-body">
          <Container>
            <h2 style={{ marginBottom: 28 }}>Keep reading</h2>
            <div className="grid grid-3 blog-grid">{related.map((b) => <BlogCard key={b.id} blog={b} />)}</div>
          </Container>
        </section>
      )}
    </>
  );
}
