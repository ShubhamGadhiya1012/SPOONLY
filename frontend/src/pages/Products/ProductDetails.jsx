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
  const [info0, setInfoTab] = useState('about');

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

  if (state === 'loading') return <><section className="pdx-top"><Container><p className="pdx-crumbs">Loading…</p></Container></section><section className="pdx-body"><Container><div className="pdx-grid"><div className="pr-skel" /><div className="pr-skel" /></div></Container></section></>;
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
  const keySpecs = specs.filter((x) => x.label).slice(0, 3);
  const hasDesc = Boolean(product.description);
  const info = info0 === 'specs' || !hasDesc ? 'specs' : 'about';

  return (
    <>
      <section className="pdx-top">
        <Container>
          <nav className="pdx-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link><i>/</i><Link to="/products">Products</Link>
            {product.category_name && <><i>/</i><span>{product.category_name}</span></>}
            <Link to="/products" className="pdx-back">← All products</Link>
          </nav>
        </Container>
      </section>

      <section className="pdx-body">
        <Container>
          <div className="pdx-grid">
            <div className="pdx-media">
              {imgs.length > 0 && has3d && (
                <div className="pdx-switch" role="tablist">
                  <button type="button" role="tab" aria-selected={tab === 'photos'} className={tab === 'photos' ? 'is-on' : ''} onClick={() => setTab('photos')}>Photos</button>
                  <button type="button" role="tab" aria-selected={tab === '3d'} className={tab === '3d' ? 'is-on' : ''} onClick={() => setTab('3d')}>3D view</button>
                </div>
              )}
              {imgs.length > 0 && (tab === 'photos' || !has3d)
                ? <Gallery images={imgs} alt={product.name} />
                : has3d
                  ? <HeroModel kind={product.model_3d || product.category_model || 'plate'} color={product.model_color || 'blue'} variant={product.name} />
                  : <div className="viewer no-photo"><span>Photos coming soon</span></div>}
            </div>

            <div className="pdx-info">
              {product.category_name && <span className="pr-eyebrow pdx-tag">{product.category_name}</span>}
              <h1>{product.name}</h1>
              {product.short_description && <p className="pdx-lead">{product.short_description}</p>}

              <div className="pdx-price">
                <div><small>{product.price ? 'Price' : 'Bulk orders'}</small><strong>{product.price ? formatPrice(product.price) : 'Get a quote'}</strong></div>
                <span>Quote within 24 hours</span>
              </div>

              {keySpecs.length > 0 && (
                <div className="pdx-keys">
                  {keySpecs.map((x) => <div key={x.label}><small>{x.label}</small><b>{x.value}</b></div>)}
                </div>
              )}

              <div className="pdx-cta">
                <PrimaryButton href={waLink(`Hi SPOONLY, I would like a quote for: ${product.name}`)} variant="wa">WhatsApp enquiry</PrimaryButton>
                <PrimaryButton to={`/contact?product=${encodeURIComponent(product.name)}`} variant="ghost">Send enquiry</PrimaryButton>
              </div>

              {(hasDesc || specs.length > 0) && (
                <div className="pdx-tabs">
                  <div className="pdx-tabbar" role="tablist">
                    {hasDesc && <button type="button" role="tab" aria-selected={info === 'about'} className={info === 'about' ? 'is-on' : ''} onClick={() => setInfoTab('about')}>About</button>}
                    {specs.length > 0 && <button type="button" role="tab" aria-selected={info === 'specs'} className={info === 'specs' ? 'is-on' : ''} onClick={() => setInfoTab('specs')}>Specifications</button>}
                  </div>
                  {info === 'about'
                    ? <div className="pdx-prose">{product.description}</div>
                    : (
                      <dl className="pdx-specs">
                        {specs.map((x, i) => (
                          <div key={i} className={x.label ? '' : 'wide'}>{x.label ? <><dt>{x.label}</dt><dd>{x.value}</dd></> : <dd>{x.value}</dd>}</div>
                        ))}
                      </dl>
                    )}
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="pdx-related">
          <Container>
            <div className="pr-meta"><h2>You may also like</h2><Link to="/products" className="pdx-all">View all →</Link></div>
            <div className="pr-grid">{related.map((p, i) => <div key={p.id} className="pr-cell" style={{ '--i': i }}><ProductCard product={p} /></div>)}</div>
          </Container>
        </section>
      )}
    </>
  );
}
