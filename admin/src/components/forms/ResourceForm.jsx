import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import FormInput from './FormInput';
import ImageUpload from './ImageUpload';
import ImageGallery from './ImageGallery';
import Loader from '../common/Loader';
import { createCrudService, getErrorMessage } from '../../services/api';

const buildDefaults = (fields) =>
  fields.reduce((acc, f) => {
    acc[f.name] = f.type === 'gallery' ? [] : f.default !== undefined ? String(f.default) : f.type === 'select' && f.options && !f.placeholder ? String(f.options[0].value) : '';
    return acc;
  }, {});

// Generic create / edit form. Works out create vs edit from the :id in the URL.
export default function ResourceForm({ config, service, preview }) {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [values, setValues] = useState(() => buildDefaults(config.fields));
  const [remote, setRemote] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  // dropdowns that load their options from the API (e.g. categories)
  useEffect(() => {
    config.fields.filter((f) => f.optionsFrom).forEach(async (f) => {
      try {
        const res = await createCrudService(f.optionsFrom.path).list({ limit: 200 });
        setRemote((r) => ({ ...r, [f.name]: res.data.map((x) => ({ value: x.id, label: x[f.optionsFrom.label] })) }));
      } catch (e) { /* ignore */ }
    });
  }, [config]);

  useEffect(() => {
    if (!isEdit) return;
    service.get(id)
      .then((item) => {
        const next = {};
        config.fields.forEach((f) => {
          const v = item[f.name];
          next[f.name] = f.type === 'gallery' ? (Array.isArray(v) ? v : []) : v === null || v === undefined ? '' : String(v);
        });
        setValues(next);
      })
      .catch((e) => { toast.error(getErrorMessage(e)); navigate(config.basePath); })
      .finally(() => setLoading(false));
  }, [id]); // eslint-disable-line

  const setValue = (name, value) => setValues((v) => ({ ...v, [name]: value }));

  const submit = async (e) => {
    e.preventDefault();
    const missing = config.fields.find((f) => f.required && f.type !== 'gallery' && !String(values[f.name] || '').trim());
    if (missing) return toast.error(`${missing.label} is required`);
    setSaving(true);
    try {
      if (isEdit) await service.update(id, values);
      else await service.create(values);
      toast.success(`${config.title} ${isEdit ? 'updated' : 'created'}`);
      navigate(config.basePath);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading…" />;

  const renderField = (f) => {
    if (f.type === 'gallery') {
      return <ImageGallery key={f.name} label={f.label} help={f.help} folder={f.folder} value={values[f.name]} onChange={(v) => setValue(f.name, v)} />;
    }
    if (f.type === 'image') {
      return <ImageUpload key={f.name} label={f.label} value={values[f.name]} folder={f.folder} onChange={(v) => setValue(f.name, v)} />;
    }
    return (
      <FormInput
        key={f.name} {...f}
        options={f.optionsFrom ? remote[f.name] || [] : f.options}
        value={values[f.name]} onChange={setValue}
      />
    );
  };

  const main = config.fields.filter((f) => !f.side);
  const side = config.fields.filter((f) => f.side);

  return (
    <form onSubmit={submit}>
      <div className="page-head sticky-head">
        <div>
          <Link to={config.basePath} className="back-link"><ArrowLeft size={16} /> Back to {config.plural}</Link>
          <h1>{isEdit ? `Edit ${config.title}` : `Add ${config.title}`}</h1>
        </div>
        <div className="head-actions">
          <Link to={config.basePath} className="btn btn-light">Cancel</Link>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : isEdit ? 'Save changes' : `Create ${config.title}`}</button>
        </div>
      </div>

      <div className={`form-grid ${side.length || preview ? '' : 'single'}`}>
        <div className="card form-main">{main.map(renderField)}</div>
        {(side.length > 0 || preview) && (
          <div className="form-side-col">
            {preview && preview(values)}
            {side.length > 0 && <div className="card form-side">{side.map(renderField)}</div>}
          </div>
        )}
      </div>
    </form>
  );
}
