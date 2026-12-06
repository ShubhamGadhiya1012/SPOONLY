import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Search } from 'lucide-react';
import DataTable, { Pagination } from '../tables/DataTable';
import ConfirmModal from '../modals/ConfirmModal';
import { getErrorMessage } from '../../services/api';

// Generic list page: search + table + pagination + delete confirmation
export default function ResourceList({ config, service }) {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.list({ search, page, limit: 10 });
      setRows(res.data);
      setMeta(res.meta);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [service, search, page]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await service.remove(toDelete.id);
      toast.success('Deleted');
      setToDelete(null);
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else load();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{config.plural} {meta && <span className="count-pill">{meta.total}</span>}</h1>
          <p className="muted">Manage your {config.plural.toLowerCase()} — search, edit or remove.</p>
        </div>
        {!config.noCreate && (
          <Link to={`${config.basePath}/create`} className="btn btn-primary"><Plus size={16} /> Add {config.title}</Link>
        )}
      </div>

      <div className="card no-pad">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder={config.search || 'Search…'} />
          </div>
          {meta && <span className="toolbar-info">{rows.length} of {meta.total}</span>}
        </div>
        <DataTable
          columns={config.columns}
          rows={rows}
          loading={loading}
          onView={config.viewable ? (r) => navigate(`${config.basePath}/${r.id}`) : undefined}
          onEdit={config.noEdit ? undefined : (r) => navigate(`${config.basePath}/${r.id}/edit`)}
          onDelete={setToDelete}
        />
        <Pagination meta={meta} onPage={setPage} />
      </div>

      <ConfirmModal
        open={Boolean(toDelete)}
        message="This record will be permanently deleted. This cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </>
  );
}
