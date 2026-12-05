import { useEffect, useState } from 'react';
import productService from '../services/productService';

// useProducts({ limit: 6 }, { skip: true })  -> does nothing while skip is true
export default function useProducts(params = {}, { skip = false } = {}) {
  const key = JSON.stringify(params);
  const [state, setState] = useState({ products: [], meta: null, loading: !skip, error: '' });

  useEffect(() => {
    if (skip) { setState({ products: [], meta: null, loading: false, error: '' }); return undefined; }
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    productService
      .getAll(params)
      .then((r) => live && setState({ products: r.data || [], meta: r.meta, loading: false, error: '' }))
      .catch((e) => live && setState({ products: [], meta: null, loading: false, error: e.message }));
    return () => { live = false; };
  }, [key, skip]); // eslint-disable-line

  return state;
}
