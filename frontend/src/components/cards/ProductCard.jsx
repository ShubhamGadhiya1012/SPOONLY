import { Link } from 'react-router-dom';
import { formatPrice, parseSpecs, productImages } from '../../utils/helpers';

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
// simple line drawings, shown when a product has no photo yet
const ICONS = {
  plate: <svg viewBox="0 0 64 64" {...s}><ellipse cx="32" cy="34" rx="25" ry="11" /><ellipse cx="32" cy="32" rx="16" ry="6.5" /></svg>,
  compartment: <svg viewBox="0 0 64 64" {...s}><ellipse cx="32" cy="34" rx="25" ry="11" /><path d="M32 34V24M32 34l-9 6M32 34l9 6" /></svg>,
  clamshell: <svg viewBox="0 0 64 64" {...s}><path d="M12 38l4 12h32l4-12zM14 38l-2-22 40-2 2 24" /><path d="M20 44h24" /></svg>,
  bowl: <svg viewBox="0 0 64 64" {...s}><path d="M8 26h48c0 14-9 24-24 24S8 40 8 26z" /><ellipse cx="32" cy="26" rx="24" ry="4" /></svg>,
  dona: <svg viewBox="0 0 64 64" {...s}><path d="M10 24l6 24h32l6-24zM10 24l12-6h20l12 6" /></svg>,
  cup: <svg viewBox="0 0 64 64" {...s}><path d="M18 12h28l-4 42H22z" /><path d="M17 18h30" /></svg>,
  ripple: <svg viewBox="0 0 64 64" {...s}><path d="M18 12h28l-4 42H22z" /><path d="M18 22h28M19 30h26M20 38h24M21 46h22" /></svg>,
  double: <svg viewBox="0 0 64 64" {...s}><path d="M18 12h28l-4 42H22z" /><rect x="24" y="24" width="16" height="16" /></svg>,
  cutlery: <svg viewBox="0 0 64 64" {...s}><ellipse cx="22" cy="16" rx="6" ry="9" /><path d="M22 25v32M42 8v14M38 8v14M46 8v14M42 22v35" /></svg>,
  other: <svg viewBox="0 0 64 64" {...s}><rect x="8" y="32" width="48" height="8" /><path d="M16 28l30-10M20 24l24-12" /></svg>,
};

// Premium portrait card: framed photo on a soft studio backdrop, category label, name,
// two key sizes as a fine-line list, price / quote and a round arrow button.
export default function ProductCard({ product }) {
  const imgs = productImages(product);
  const kind = product.model_3d || product.category_model || 'plate';
  const specs = parseSpecs(product.specs).filter((x) => x.label).slice(0, 2);
  return (
    <Link to={`/products/${product.slug}`} className="pcard" aria-label={product.name}>
      <div className="pcard-media">
        {imgs[0]
          ? <img className="a" src={imgs[0]} alt={product.name} loading="lazy" />
          : <div className="ph">{ICONS[kind] || ICONS.plate}</div>}
        {imgs[1] && <img className="b" src={imgs[1]} alt="" loading="lazy" />}
        {Number(product.show_3d) !== 0 && <span className="count">3D view</span>}
      </div>
      <div className="pcard-body">
        {product.category_name && <span className="tag">{product.category_name}</span>}
        <h3>{product.name}</h3>
        {specs.length > 0 && (
          <dl className="pcard-specs">
            {specs.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}
          </dl>
        )}
        <div className="pcard-foot">
          <div className="pcard-price">
            <small>{product.price ? 'Price' : 'Bulk orders'}</small>
            <strong>{product.price ? formatPrice(product.price) : 'Get a quote'}</strong>
          </div>
          <span className="go" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
          </span>
        </div>
      </div>
    </Link>
  );
}