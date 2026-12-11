import { useSite } from '../../context/SiteContext';
import { productImages } from '../../utils/helpers';

const WaIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.2C2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2C18.1 1.3 15.2.2 12 .2 5.5.2.2 5.5.2 12c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.6c1.7.9 3.7 1.4 5.6 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.4-8.4z" /></svg>
);

// Compact product card: photo + name + WhatsApp enquiry with a ready message for this product.
// The number comes from Admin -> Settings -> Contact -> WhatsApp number.
export default function ProductCard({ product }) {
  const { waLink, hasWhatsApp } = useSite();
  const img = productImages(product)[0];
  const msg = `Hi SPOONLY, I would like to enquire about: ${product.name}${product.category_name ? ` (${product.category_name})` : ''}.\nPlease share price, sizes and minimum order quantity.`;
  return (
    <div className="pcard">
      <div className="pcard-media">
        {img ? <img src={img} alt={product.name} loading="lazy" /> : <span className="ph">No photo</span>}
      </div>
      <h3 className="pcard-name">{product.name}</h3>
      <a className="pcard-enq" href={waLink(msg)} target={hasWhatsApp ? '_blank' : undefined} rel="noopener noreferrer" aria-label={`Enquire about ${product.name} on WhatsApp`}>
        <WaIcon /> Enquire
      </a>
    </div>
  );
}
