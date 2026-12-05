export default function ConfirmModal({ open, title = 'Are you sure?', message, confirmText = 'Delete', onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <button className="btn btn-light" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>{loading ? 'Please wait…' : confirmText}</button>
        </div>
      </div>
    </div>
  );
}
