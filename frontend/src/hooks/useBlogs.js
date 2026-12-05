import { useEffect, useState } from 'react';
import blogService from '../services/blogService';

export default function useBlogs(params = {}) {
  const key = JSON.stringify(params);
  const [state, setState] = useState({ blogs: [], meta: null, loading: true, error: '' });

  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    blogService
      .getAll(params)
      .then((r) => live && setState({ blogs: r.data || [], meta: r.meta, loading: false, error: '' }))
      .catch((e) => live && setState({ blogs: [], meta: null, loading: false, error: e.message }));
    return () => { live = false; };
  }, [key]); // eslint-disable-line

  return state;
}
