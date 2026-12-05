import { Link } from 'react-router-dom';
import { assetUrl, formatDate, initials } from '../../utils/helpers';

// Editorial card. The cover always fills a fixed frame (any uploaded image is centred and cropped to fit).
// featured = large horizontal card for the newest article.
export default function BlogCard({ blog, featured = false }) {
  return (
    <Link to={`/blog/${blog.slug}`} className={`bcard ${featured ? 'featured' : ''}`}>
      <div className="bcard-media">
        {blog.image ? <img src={assetUrl(blog.image)} alt={blog.title} loading="lazy" /> : <div className="ph-text">{initials(blog.title)}</div>}
      </div>
      <div className="bcard-body">
        <span className="bcard-meta">{formatDate(blog.created_at)}{blog.author ? ` by ${blog.author}` : ''}</span>
        <h3>{blog.title}</h3>
        {blog.excerpt && <p>{blog.excerpt}</p>}
        <span className="bcard-more">Read article</span>
      </div>
    </Link>
  );
}
