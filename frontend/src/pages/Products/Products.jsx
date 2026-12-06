import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Container from '../../components/common/Container';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import ProductCard from '../../components/cards/ProductCard';
import useProducts from '../../hooks/useProducts';
import productService from '../../services/productService';
import { useSite } from '../../context/SiteContext';

const Search = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);

// Products page: dark editorial header with search, sticky category tabs, numbered product grid, quote band.
export default function Products() {
  const { waLink } = useSite();
  const [params, setParams] = useSearchParams();
  const catSlug = params.get('category') || '';
  const [categories, setCategories] = useState([]);
  const [catsLoaded, setCatsLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const tabsRef = useRef(null);
  const inkRef = useRef(null);

  useEffect(() => {
    document.title = 'Products | Spoonly';
    productService.getCategories().then(setCategories).catch(() => {}).finally(() => setCatsLoaded(true));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { setQuery(search); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const category = categories.find((c) => c.slug === catSlug);
  const pick = (slug) => {
    setPage(1);
    if (slug) setParams({ category: slug });
    else setParams({});
  };

  const { products, meta, loading, error } = useProducts(
    { page, limit: 12, search: query || undefined, category_id: category?.id },
    { skip: Boolean(catSlug) && !catsLoaded }
  );

  // sliding underline under the active tab
  useEffect(() => {
    const bar = tabsRef.current; const ink = inkRef.current;
    if (!bar || !ink) return;
    const on = bar.querySelector('.is-on');
    if (!on) return;
    ink.style.width = `${on.offsetWidth}px`;
    ink.style.transform = `translateX(${on.offsetLeft}px)`;
    const l = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    bar.scrollTo({ left: l, behavior: 'smooth' });
  }, [catSlug, categories]);

  const total = meta?.total ?? products.length;
  const label = category ? category.name : 'All products';

  return (
    <>
      <section className="pr-hero">
        <span className="pr-rings" aria-hidden="true" />
        <Container>
          <div className="pr-hero-in">
            <div>
              <span className="pr-eyebrow">The collection</span>
              <h1>Tableware, <em>crafted</em> for every table.</h1>
              <p>Plates, clamshells, bowls, cups and paper cutlery.</p>
            </div>
            <label className="pr-search">
              <Search />
              <input type="search" placeholder="Search the collection…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
            </label>
          </div>
        </Container>
      </section>

      <div className="pr-tabs-wrap">
        <Container>
          <div className="pr-tabs" ref={tabsRef} role="tablist">
            <button type="button" role="tab" aria-selected={!catSlug} className={!catSlug ? 'is-on' : ''} onClick={() => pick('')}>All</button>
            {categories.map((c) => (
              <button type="button" role="tab" aria-selected={catSlug === c.slug} key={c.id} className={catSlug === c.slug ? 'is-on' : ''} onClick={() => pick(c.slug)}>{c.name}</button>
            ))}
            <span className="pr-ink" ref={inkRef} aria-hidden="true" />
          </div>
        </Container>
      </div>

      <section className="pr-body">
        <Container>
          <div className="pr-meta">
            <h2>{label}</h2>
            {!loading && !error && <span>{query ? `${total} result${total === 1 ? '' : 's'} for "${query}"` : `${total} product${total === 1 ? '' : 's'}`}</span>}
          </div>

          {loading ? (
            <div className="pr-grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="pr-skel" style={{ '--i': i }} />)}</div>
          ) : error ? (
            <p className="pr-empty">Could not load products. Please make sure the server is running.</p>
          ) : products.length === 0 ? (
            <div className="pr-empty"><b>Nothing found</b><span>Try another category or a different search word.</span></div>
          ) : (
            <div className="pr-grid" key={`${catSlug}-${query}-${page}`}>
              {products.map((p, i) => <div key={p.id} className="pr-cell" style={{ '--i': i }}><ProductCard product={p} /></div>)}
            </div>
          )}

          {meta && meta.pages > 1 && (
            <nav className="pr-pager" aria-label="Pages">
              <button type="button" disabled={page <= 1} onClick={() => { setPage(page - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>← Prev</button>
              <span><b>{String(meta.page).padStart(2, '0')}</b> / {String(meta.pages).padStart(2, '0')}</span>
              <button type="button" disabled={page >= meta.pages} onClick={() => { setPage(page + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Next →</button>
            </nav>
          )}

          <div className="pr-quote">
            <span className="pr-quote-word" aria-hidden="true">Quote</span>
            <div className="pr-q-main">
              <span className="pr-eyebrow">Bulk &amp; custom</span>
              <h3>Need bulk quantities or <em>custom packs?</em></h3>
              <p>Tell us what you need and we will send a quote within 24 hours.</p>
            </div>
            <ol className="pr-q-steps">
              <li><b>01</b><span>Tell us your product and quantity</span></li>
              <li><b>02</b><span>Get a quote within 24 hours</span></li>
              <li><b>03</b><span>Confirm, and we take it from there</span></li>
            </ol>
            <div className="pr-q-cta">
              <small>Start your enquiry</small>
              <PrimaryButton href={waLink('Hi SPOONLY, I would like a quote for bulk orders.')} variant="wa">WhatsApp enquiry</PrimaryButton>
              <PrimaryButton to="/contact" variant="light">Send enquiry</PrimaryButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
