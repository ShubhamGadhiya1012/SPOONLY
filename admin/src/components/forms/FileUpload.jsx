import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FileText, Upload, X } from 'lucide-react';
import mediaService from '../../services/mediaService';
import { getErrorMessage } from '../../services/api';
import { assetUrl } from '../../utils/helpers';

// Upload one PDF (e.g. the product catalogue). Stores the file URL in the setting.
export default function FileUpload({ label, value, onChange, folder = 'general', accept = 'application/pdf', help }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (accept === 'application/pdf' && file.type !== 'application/pdf') {
      toast.error('Please choose a PDF file');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const [item] = await mediaService.upload([file], folder);
      onChange(item.url);
      toast.success('File uploaded. Click "Save settings" to publish it.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const name = value ? decodeURIComponent(String(value).split('/').pop()) : '';

  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      {value ? (
        <div className="file-upload">
          <FileText size={22} />
          <a href={assetUrl(value)} target="_blank" rel="noopener noreferrer" className="file-name" title="Open file">{name}</a>
          <button type="button" className="btn btn-light btn-sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
            {uploading ? 'Uploading…' : 'Replace'}
          </button>
          <button type="button" className="icon-btn danger" onClick={() => onChange('')} title="Remove">
            <X size={16} />
          </button>
        </div>
      ) : (
        <button type="button" className="image-drop file-drop" onClick={() => inputRef.current?.click()} disabled={uploading}>
          <Upload size={24} />
          <span>{uploading ? 'Uploading…' : 'Click to upload PDF'}</span>
        </button>
      )}
      {help && <small className="muted">{help}</small>}
      <input ref={inputRef} type="file" accept={accept} hidden onChange={handleFile} />
    </div>
  );
}
