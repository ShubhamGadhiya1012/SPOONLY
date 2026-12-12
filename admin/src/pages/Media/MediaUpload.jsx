import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, UploadCloud } from 'lucide-react';
import mediaService from '../../services/mediaService';
import { getErrorMessage } from '../../services/api';
import { formatBytes } from '../../utils/helpers';

const FOLDERS = ['general', 'products', 'blogs', 'pages', 'team', 'catalog', 'certifications', 'items'];

export default function MediaUpload() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [folder, setFolder] = useState('general');
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);

  const addFiles = (list) => setFiles((f) => [...f, ...Array.from(list)].slice(0, 10));

  const upload = async () => {
    if (!files.length) return toast.error('Choose at least one file');
    setUploading(true);
    try {
      await mediaService.upload(files, folder);
      toast.success(`${files.length} file(s) uploaded`);
      navigate('/media');
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <Link to="/media" className="back-link"><ArrowLeft size={16} /> Back to library</Link>
          <h1>Upload files</h1>
        </div>
        <button className="btn btn-primary" onClick={upload} disabled={uploading || !files.length}>{uploading ? 'Uploading…' : 'Upload'}</button>
      </div>

      <div className="card narrow">
        <div className="form-group">
          <label>Folder</label>
          <select value={folder} onChange={(e) => setFolder(e.target.value)}>
            {FOLDERS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>

        <div
          className={`dropzone ${drag ? 'drag' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
        >
          <UploadCloud size={40} />
          <p><strong>Click to choose</strong> or drag & drop files here</p>
          <small>JPG, PNG, WEBP, GIF, SVG, AVIF or PDF · max 25 MB each · up to 10 files</small>
          <input ref={inputRef} type="file" multiple hidden accept="image/*,application/pdf" onChange={(e) => addFiles(e.target.files)} />
        </div>

        {files.length > 0 && (
          <ul className="file-list">
            {files.map((f, i) => (
              <li key={i}>
                <span>{f.name}</span>
                <small>{formatBytes(f.size)}</small>
                <button type="button" className="icon-btn danger" onClick={() => setFiles(files.filter((_, x) => x !== i))}>×</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
