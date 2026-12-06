import { Link } from 'react-router-dom';
import { assetUrl, formatDate, initials } from '../../utils/helpers';

// Compact blog card (styles in styles/blogx.css). featured = the wide cover-story card on the blog page.
export const readTime = (b) => {
  const words = String(b?.content || b?.excerpt || '').trim().split(/\s+/).filter(Boolean).length;
  return b?.content ? Math.max(1, Math.round(words / 200)) : null;
};

export default function BlogCard({ blog, featured = false }) {
  const mins = readTime(blog);
  return (
    <Link to={`/blog/${blog.slug}`} className={`bx-card ${featured ? 'is-featured' : ''}`}>
      <div className="bx-media">
        {blog.image
          ? <img src={assetUrl(blog.image)} alt={blog.title} loading={featured ? 'eager' : 'lazy'} draggable="false" />
          : <span className="bx-mono" aria-hidden="true">{initials(blog.title)}</span>}
        {featured && <span className="bx-flag">Cover story</span>}
      </div>
      <div className="bx-body">
        <div className="bx-meta">
          <span>{formatDate(blog.created_at)}</span>
          {mins && <span>{mins} min read</span>}
        </div>
        <h3>{blog.title}</h3>
        {blog.excerpt && <p>{blog.excerpt}</p>}
        <div className="bx-foot">
          <span className="bx-by">{blog.author ? `By ${blog.author}` : 'Spoonly Journal'}</span>
          <span className="bx-go">{featured ? 'Read article' : 'Read'}
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
