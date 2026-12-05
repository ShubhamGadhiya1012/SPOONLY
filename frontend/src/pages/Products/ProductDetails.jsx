import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from '../../components/common/Container';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import ProductCard from '../../components/cards/ProductCard';
import Gallery from '../../components/common/Gallery';
import HeroModel from '../../animations/three/HeroModel';
import productService from '../../services/productService';
import { useSite } from '../../context/SiteContext';
import { formatPrice, parseSpecs, productImages } from '../../utils/helpers';

export default function ProductDetails() {
  const { slug } = useParams();
  const { waLink } = useSite();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [state, setState] = useState('loading'); // loading | ok | missing
  const [tab, setTab] = useState('photos');

  useEffect(() => {
    setState('loading');
    productService.getBySlug(slug)
      .then((p) => {
        setProduct(p);
        setTab(productImages(p).length || Number(p.show_3d) === 0 ? 'photos' : '3d');
        setState('ok');
        document.title = `${p.name} | Spoonly`;
      })
      .catch(() => setState('missing'));
    productService.getRelated(slug).then(setRelated).catch(() => setRelated([]));
  }, [slug]);

  if (state === 'loading') return <section className="pd"><Container><p className="state-text">Loading…</p></Container></section>;
  if (state === 'missing') {
    return (
      <section className="not-found"><div>
        <h1>Product not found</h1>
        <PrimaryButton to="/products">Back to products</PrimaryButton>
      </div></section>
    );
  }

  const imgs = productImages(product);
  const has3d = Number(product.show_3d) !== 0;   // Admin -> Products -> "3D view"
  const specs = parseSpecs(product.specs);

  return (
    <>
      <section className="pd page-body">
        <Container>
          <p className="crumbs"><Link to="/">Home</Link> / <Link to="/products">Products</Link> / {product.name}</p>
          <div className="pd-grid">
            <div className="pd-media">
              {imgs.length > 0 && has3d && (
                <div className="tabs" role="tablist">
                  <button type="button" role="tab" aria-selected={tab === 'photos'} className={`tab ${tab === 'photos' ? 'active' : ''}`} onClick={() => setTab('photos')}>Photos</button>
                  <button type="button" role="tab" aria-selected={tab === '3d'} className={`tab ${tab === '3d' ? 'active' : ''}`} onClick={() => setTab('3d')}>3D view</button>
                </div>
              )}
              {imgs.length > 0 && (tab === 'photos' || !has3d)
                ? <Gallery images={imgs} alt={product.name} />
                : has3d
                  ? <HeroModel kind={product.model_3d || product.category_model || 'plate'} color={product.model_color || 'blue'} variant={product.name} />
                  : <div className="viewer no-photo"><span>Photos coming soon</span></div>}
            </div>

            <div className="pd-info">
              {product.category_name && <span className="tag">{product.category_name}</span>}
              <h1>{product.name}</h1>
              <p className="price">{product.price ? formatPrice(product.price) : 'Get a quote'}</p>
              {product.short_description && <p className="lead">{product.short_description}</p>}
              {product.description && <div className="prose">{product.description}</div>}
              {specs.length > 0 && (
                <dl className="specs">
                  {specs.map((x, i) => (
                    <div key={i}>{x.label ? <><dt>{x.label}</dt><dd>{x.value}</dd></> : <dd style={{ gridColumn: '1 / -1' }}>{x.value}</dd>}</div>
                  ))}
                </dl>
              )}
              <div className="btns left">
                <PrimaryButton href={waLink(`Hi SPOONLY, I would like a quote for: ${product.name}`)} variant="wa">WhatsApp Inquiry</PrimaryButton>
                <PrimaryButton to={`/contact?product=${encodeURIComponent(product.name)}`}>Send enquiry</PrimaryButton>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="page-body">
          <Container>
            <h2 style={{ marginBottom: 28 }}>You may also like</h2>
            <div className="grid grid-4 compact">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </Container>
        </section>
      )}
    </>
  );
}