import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus, X } from 'lucide-react';
import mediaService from '../../services/mediaService';
import { getErrorMessage } from '../../services/api';
import { assetUrl } from '../../utils/helpers';

export default function ImageUpload({ label, value, onChange, folder = 'general' }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const [item] = await mediaService.upload([file], folder);
      onChange(item.url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <div className="image-upload">
        {value ? (
          <div className="image-preview">
            <img src={assetUrl(value)} alt="" />
            <button type="button" className="icon-btn danger" onClick={() => onChange('')} title="Remove">
              <X size={16} />
            </button>
          </div>
        ) : (
          <button type="button" className="image-drop" onClick={() => inputRef.current?.click()} disabled={uploading}>
            <ImagePlus size={26} />
            <span>{uploading ? 'Uploading…' : 'Click to upload'}</span>
          </button>
        )}
        {value && (
          <button type="button" className="btn btn-light btn-sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
            {uploading ? 'Uploading…' : 'Change image'}
          </button>
        )}
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFile} />
      </div>
    </div>
  );
}
