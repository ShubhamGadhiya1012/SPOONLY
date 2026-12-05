import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import FormInput from './FormInput';
import ImageUpload from './ImageUpload';
import Loader from '../common/Loader';
import { getErrorMessage } from '../../services/api';
import { applyTheme } from '../../utils/theme';

// Used by every Settings page.
// live     -> changes are shown on this admin panel straight away (Theme page)
// defaults -> adds a "Reset to default" button
// preview  -> extra content shown above the form
export default function SettingsForm({ config, service, live = false, defaults = null, preview = null }) {
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const saved = useRef({});

  useEffect(() => {
    service.get()
      .then((data) => {
        const v = {};
        config.fields.filter((f) => f.type !== 'heading').forEach((f) => { v[f.name] = data?.[f.name] ?? ''; });
        saved.current = v;
        setValues(v);
      })
      .catch((e) => toast.error(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [config, service]);

  // leaving the page without saving puts the saved theme back
  useEffect(() => () => { if (live) applyTheme(saved.current, { cache: false }); }, [live]);

  const setValue = (name, value) => {
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (live) applyTheme(next, { cache: false });
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await service.update(values);
      saved.current = values;
      if (live) applyTheme(values);
      toast.success('Settings saved');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const resetDefaults = () => {
    const next = { ...values, ...defaults };
    setValues(next);
    if (live) applyTheme(next, { cache: false });
    toast('Defaults loaded. Click "Save settings" to keep them.');
  };

  if (loading) return <Loader text="Loading settings…" />;

  const grouped = config.layout === 'colors';

  return (
    <form onSubmit={submit}>
      <div className="page-head">
        <div>
          <h1>{config.title}</h1>
          <p className="muted">{config.description}</p>
        </div>
        <div className="btn-row">
          {defaults && <button type="button" className="btn btn-light" onClick={resetDefaults}>Reset to default</button>}
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>
        </div>
      </div>
      {preview}
      <div className="card narrow">
        <div className={grouped ? 'color-grid' : undefined}>
          {config.fields.map((f, i) => {
            if (f.type === 'heading') return <h3 className="form-section" key={`h${i}`} style={grouped ? { gridColumn: '1 / -1' } : undefined}>{f.label}</h3>;
            if (f.type === 'image') return <ImageUpload key={f.name} label={f.label} value={values[f.name]} folder={f.folder} onChange={(v) => setValue(f.name, v)} />;
            return <FormInput key={f.name} {...f} value={values[f.name]} onChange={setValue} />;
          })}
        </div>
      </div>
    </form>
  );
}
