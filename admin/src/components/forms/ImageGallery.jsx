import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, ImagePlus, Star, X } from 'lucide-react';
import mediaService from '../../services/mediaService';
import { getErrorMessage } from '../../services/api';
import { assetUrl } from '../../utils/helpers';

// Many images for one record. First image = cover. Drag to reorder (or use the arrows on touch screens).
export default function ImageGallery({ label, value = [], onChange, folder = 'products', max = 12, help }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const list = Array.isArray(value) ? value : [];

  const upload = async (files) => {
    const room = max - list.length;
    if (room <= 0) return toast.error(`You can add up to ${max} images`);
    setUploading(true);
    try {
      const saved = await mediaService.upload(Array.from(files).slice(0, room), folder);
      onChange([...list, ...saved.map((m) => m.url)]);
      toast.success(`${saved.length} image(s) added`);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const move = (from, to) => {
    if (to < 0 || to >= list.length || from === to) return;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <div className="gallery">
        {list.map((url, i) => (
          <div
            key={url + i}
            className={`gallery-item ${dragOver === i ? 'over' : ''}`}
            draggable
            onDragStart={() => setDragFrom(i)}
            onDragOver={(e) => { e.preventDefault(); setDragOver(i); }}
            onDragLeave={() => setDragOver(null)}
            onDrop={(e) => { e.preventDefault(); move(dragFrom, i); setDragFrom(null); setDragOver(null); }}
            onDragEnd={() => { setDragFrom(null); setDragOver(null); }}
          >
            <img src={assetUrl(url)} alt="" />
            {i === 0 && <span className="cover">Cover</span>}
            <div className="gallery-tools">
              <button type="button" title="Move left" onClick={() => move(i, i - 1)}><ChevronLeft size={14} /></button>
              {i !== 0 && <button type="button" title="Make cover" onClick={() => move(i, 0)}><Star size={13} /></button>}
              <button type="button" title="Move right" onClick={() => move(i, i + 1)}><ChevronRight size={14} /></button>
              <button type="button" title="Remove" onClick={() => onChange(list.filter((_, x) => x !== i))}><X size={14} /></button>
            </div>
          </div>
        ))}
        {list.length < max && (
          <button type="button" className="gallery-add" onClick={() => inputRef.current?.click()} disabled={uploading}>
            <ImagePlus size={24} />
            {uploading ? 'Uploading…' : 'Add images'}
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files.length && upload(e.target.files)} />
      <small className="help">{help || `Up to ${max} images. The first image is the cover. Drag to change the order.`}</small>
    </div>
  );
}
