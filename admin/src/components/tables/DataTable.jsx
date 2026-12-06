import { Eye, Pencil, Trash2, ChevronLeft, ChevronRight, UserRound } from 'lucide-react';
import { assetUrl, formatDate, formatPrice, truncate } from '../../utils/helpers';

function Cell({ col, row }) {
  const v = row[col.key];
  switch (col.type) {
    case 'image':
      return v ? <img className="thumb" src={assetUrl(v)} alt="" /> : <span className="thumb placeholder">{col.avatar && <UserRound size={22} />}</span>;
    case 'status':
      return <span className={`badge ${v === 'active' ? 'green' : 'gray'}`}>{v === 'active' ? 'Active' : 'Inactive'}</span>;
    case 'bool':
      return <span className={`badge ${Number(v) === 1 ? 'orange' : 'gray'}`}>{Number(v) === 1 ? 'Yes' : 'No'}</span>;
    case 'read':
      return <span className={`badge ${Number(v) === 1 ? 'gray' : 'orange'}`}>{Number(v) === 1 ? 'Read' : 'New'}</span>;
    case 'count':
      return Array.isArray(v) ? v.length : 0;
    case 'price':
      return formatPrice(v);
    case 'date':
      return formatDate(v);
    default:
      return v === null || v === undefined || v === '' ? '-' : truncate(String(v), col.truncate || 60);
  }
}

export default function DataTable({ columns, rows, loading, onView, onEdit, onDelete, emptyText = 'No records found.' }) {
  const hasActions = onView || onEdit || onDelete;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => <th key={c.key}>{c.label}</th>)}
            {hasActions && <th className="actions-col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr><td colSpan={columns.length + 1} className="table-empty">Loading…</td></tr>
          )}
          {!loading && rows.length === 0 && (
            <tr><td colSpan={columns.length + 1} className="table-empty">{emptyText}</td></tr>
          )}
          {!loading && rows.map((row) => (
            <tr key={row.id}>
              {columns.map((c) => <td key={c.key}><Cell col={c} row={row} /></td>)}
              {hasActions && (
                <td className="actions-col">
                  {onView && <button className="icon-btn" title="View" onClick={() => onView(row)}><Eye size={16} /></button>}
                  {onEdit && <button className="icon-btn" title="Edit" onClick={() => onEdit(row)}><Pencil size={16} /></button>}
                  {onDelete && <button className="icon-btn danger" title="Delete" onClick={() => onDelete(row)}><Trash2 size={16} /></button>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ meta, onPage }) {
  if (!meta || !meta.pages || meta.pages <= 1) return null;
  return (
    <div className="pagination">
      <span className="muted">Page {meta.page} of {meta.pages} · {meta.total} records</span>
      <div>
        <button className="icon-btn" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}><ChevronLeft size={16} /></button>
        <button className="icon-btn" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)}><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}
