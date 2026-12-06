import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Copy, FileText, Trash2, Upload } from 'lucide-react';
import mediaService from '../../services/mediaService';
import { getErrorMessage } from '../../services/api';
import { assetUrl, formatBytes } from '../../utils/helpers';
import Loader from '../../components/common/Loader';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { Pagination } from '../../components/tables/DataTable';

export default function MediaLibrary() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await mediaService.list({ page, limit: 60 });
      setItems(res.data);
      setMeta(res.meta);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const copy = async (url) => {
    try {
      await navigator.clipboard.writeText(assetUrl(url));
      toast.success('Link copied');
    } catch { toast.error('Could not copy'); }
  };

  const remove = async () => {
    try {
      await mediaService.remove(toDelete.id);
      toast.success('File deleted');
      setToDelete(null);
      load();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Media Library</h1><p className="muted">{meta ? `${meta.total} files` : ' '}</p></div>
        <Link to="/media/upload" className="btn btn-primary"><Upload size={16} /> Upload files</Link>
      </div>

      {loading ? <Loader /> : items.length === 0 ? (
        <div className="card empty-state"><p>No files yet.</p><Link className="btn btn-primary" to="/media/upload">Upload your first file</Link></div>
      ) : (
        <div className="media-grid">
          {items.map((m) => (
            <div className="media-card" key={m.id}>
              <div className="media-thumb">
                {m.mime_type?.startsWith('image/') ? <img src={assetUrl(m.url)} alt="" loading="lazy" /> : <FileText size={36} />}
              </div>
              <div className="media-actions">
                <button className="icon-btn" title="Copy link" onClick={() => copy(m.url)}><Copy size={14} /></button>
                <button className="icon-btn danger" title="Delete" onClick={() => setToDelete(m)}><Trash2 size={14} /></button>
              </div>
              <div className="media-info">
                <strong title={m.original_name}>{m.original_name}</strong>
                <small>{m.folder} · {formatBytes(m.size)}</small>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />

      <ConfirmModal open={Boolean(toDelete)} message="Delete this file? Pages that use it will show a broken image." onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
