import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl, formatDate, initials } from '../../utils/helpers';

// Editorial blog card (styles in styles/blog.css).
//   featured = the large cover story at the top of the blog page
//   index    = shown as a small "No. 02" label
// The card leans towards the pointer in 3D on desktop (CSS vars --rx / --ry / --mx / --my).
export const readTime = (b) => {
  const words = String(b?.content || b?.excerpt || '').trim().split(/\s+/).filter(Boolean).length;
  return b?.content ? Math.max(1, Math.round(words / 200)) : null;
};

export default function BlogCard({ blog, featured = false, index }) {
  const ref = useRef(null);
  const mins = readTime(blog);
  const max = featured ? 4 : 7;

  const move = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${(x - 0.5) * max}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * max}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div className={`bl-slot ${featured ? 'is-featured' : ''}`} data-bl3d>
      <Link ref={ref} to={`/blog/${blog.slug}`} className={`bl-card ${featured ? 'featured' : ''}`} onPointerMove={move} onPointerLeave={leave}>
        <div className="bl-media">
          {blog.image
            ? <img src={assetUrl(blog.image)} alt={blog.title} loading={featured ? 'eager' : 'lazy'} draggable="false" />
            : <span className="bl-mono" aria-hidden="true">{initials(blog.title)}</span>}
          {featured && <span className="bl-flag">Cover story</span>}
        </div>
        <div className="bl-body">
          <div className="bl-meta">
            {index != null && <span className="bl-no">No. {String(index).padStart(2, '0')}</span>}
            <span>{formatDate(blog.created_at)}</span>
            {mins && <span>{mins} min read</span>}
          </div>
          <h3>{blog.title}</h3>
          {blog.excerpt && <p>{blog.excerpt}</p>}
          <div className="bl-foot">
            <span className="bl-by">{blog.author ? `By ${blog.author}` : 'Spoonly Journal'}</span>
            <span className="bl-go" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8" /></svg>
            </span>
          </div>
        </div>
        <span className="bl-glare" aria-hidden="true" />
      </Link>
    </div>
  );
}
