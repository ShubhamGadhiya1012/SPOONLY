import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Container from '../../components/common/Container';
import PageHero from '../../components/common/PageHero';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import ProductCard from '../../components/cards/ProductCard';
import useProducts from '../../hooks/useProducts';
import productService from '../../services/productService';
import { useSite } from '../../context/SiteContext';

export default function Products() {
  const { waLink } = useSite();
  const [params, setParams] = useSearchParams();
  const catSlug = params.get('category') || '';
  const [categories, setCategories] = useState([]);
  const [catsLoaded, setCatsLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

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

  return (
    <>
      <PageHero title="Products" subtitle="Plates, compartment plates, clamshells, bowls, cups and paper cutlery. Pick a category or search." />
      <section className="page-body">
        <Container>
          <div className="filters">
            <div className="chips">
              <button type="button" className={`chip ${!catSlug ? 'active' : ''}`} onClick={() => pick('')}>All</button>
              {categories.map((c) => (
                <button type="button" key={c.id} className={`chip ${catSlug === c.slug ? 'active' : ''}`} onClick={() => pick(c.slug)}>{c.name}</button>
              ))}
            </div>
            <input className="search-input" type="search" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
          </div>

          {loading ? <p className="state-text">Loading products…</p>
            : error ? <p className="state-text">Could not load products. Please make sure the server is running.</p>
            : products.length === 0 ? <p className="state-text">No products found.</p>
            : <div className="grid grid-4 compact">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>}

          {meta && meta.pages > 1 && (
            <div className="pager">
              <button type="button" className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {meta.page} of {meta.pages}</span>
              <button type="button" className="btn btn-ghost" disabled={page >= meta.pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}

          <div className="quote-band">
            <h3>Need bulk quantities or custom packs?</h3>
            <div className="btns">
              <PrimaryButton href={waLink('Hi SPOONLY, I would like a quote for bulk orders.')} variant="wa">WhatsApp Inquiry</PrimaryButton>
              <PrimaryButton to="/contact">Send enquiry</PrimaryButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
