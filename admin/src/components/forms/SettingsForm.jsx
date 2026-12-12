import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import FormInput, { FontPairs } from './FormInput';
import ImageUpload from './ImageUpload';
import ImageGallery from './ImageGallery';
import FileUpload from './FileUpload';
import Loader from '../common/Loader';
import { getErrorMessage } from '../../services/api';
import { applyTheme } from '../../utils/theme';

// Used by every Settings page.
// live     -> changes are shown on this admin panel straight away (Theme page)
// defaults -> adds a "Reset to default" button
// preview  -> extra content shown above the form
// gallery fields are saved as one setting: image paths, one per line
const toList = (v) => String(v || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);

export default function SettingsForm({ config, service, live = false, defaults = null, preview = null }) {
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const saved = useRef({});
  const [active, setActive] = useState(0);

  useEffect(() => {
    service.get()
      .then((data) => {
        const v = {};
        config.fields.filter((f) => f.type !== 'heading' && f.type !== 'fontpairs').forEach((f) => { v[f.name] = data?.[f.name] ?? ''; });
        saved.current = { ...v };
        // a social link that points to another site (wrong paste) becomes that platform's own address
        config.fields.filter((f) => f.base && v[f.name]).forEach((f) => {
          const host = new URL(f.base).hostname.replace(/^www\./, '');
          const ok = host === 'x.com' ? /(^|\/\/)(www\.)?(x|twitter)\.com/i.test(v[f.name]) : v[f.name].toLowerCase().includes(host);
          if (!ok) v[f.name] = f.base;
        });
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

  // ---- chip mode: one section at a time, each with its own preview + reset ----
  if (config.chips) {
    const sections = [];
    config.fields.forEach((f) => {
      if (f.type === 'heading') sections.push({ label: f.label, fields: [] });
      else if (f.type === 'fontpairs') (sections[sections.length - 1]).fields.push(f);
      else (sections[sections.length - 1] || sections[sections.push({ label: 'General', fields: [] }) - 1]).fields.push(f);
    });
    const sec = sections[Math.min(active, sections.length - 1)];
    const short = (l) => l.replace(/^Scroll story - /, '').replace(/\s*\(.*$/, '').replace(/^"(.*)" section$/, '$1');
    const real = sec.fields.filter((f) => f.name);
    const dirty = real.some((f) => (values[f.name] ?? '') !== (saved.current[f.name] ?? ''));
    const patch = (fn) => setValues((prev) => { const next = { ...prev }; real.forEach((f) => { next[f.name] = fn(f); }); if (live) applyTheme(next, { cache: false }); return next; });
    const resetSection = () => { patch((f) => (defaults && defaults[f.name] !== undefined ? defaults[f.name] : '')); toast(defaults ? 'Section reset to default. Click Save to keep it.' : 'Section cleared. Save to use the default website text.'); };
    return (
      <form onSubmit={submit}>
        <div className="page-head sticky-head">
          <div>
            <h1>{config.title}</h1>
            <p className="muted">{config.description.split('.')[0]}.</p>
          </div>
          <div className="btn-row"><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button></div>
        </div>
        {typeof preview === 'function' ? preview(values, sec) : preview}
        <div className="chip-bar">
          {sections.map((s, i) => (
            <button type="button" key={i} className={`sec-chip ${i === active ? 'on' : ''}`} onClick={() => setActive(i)}>{short(s.label)}</button>
          ))}
        </div>
        <div>
          <div className="card">
            <div className="sec-head">
              <h3>{short(sec.label)}{dirty && <span className="dirty-dot" title="Unsaved changes" />}</h3>
              <div className="btn-row">
                <button type="button" className="btn btn-light btn-sm" disabled={!dirty} onClick={() => patch((f) => saved.current[f.name] ?? '')}>Undo changes</button>
                <button type="button" className="btn btn-light btn-sm" onClick={resetSection}>Reset section</button>
              </div>
            </div>
            <div className={`sec-fields ${config.layout === 'colors' ? 'colors' : ''}`}>
              {sec.fields.map((f) => f.type === 'fontpairs'
                ? <FontPairs key="pairs" heading={values.theme_font_heading} body={values.theme_font_body} onPick={(h, b) => { setValue('theme_font_heading', h); setValue('theme_font_body', b); }} />
                : f.type === 'image'
                ? <ImageUpload key={f.name} label={f.label} help={f.help} shape={f.shape} tag={f.tag} value={values[f.name]} folder={f.folder} onChange={(v) => setValue(f.name, v)} />
                : f.type === 'gallery'
                ? <ImageGallery key={f.name} label={f.label} help={f.help} max={f.max} folder={f.folder} value={toList(values[f.name])} onChange={(l) => setValue(f.name, l.join('\n'))} />
                : f.type === 'file'
                ? <FileUpload key={f.name} label={f.label} help={f.help} value={values[f.name]} folder={f.folder} onChange={(v) => setValue(f.name, v)} />
                : <FormInput key={f.name} {...f} value={values[f.name]} onChange={setValue} />)}
            </div>
          </div>
        </div>
      </form>
    );
  }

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
      {typeof preview !== 'function' && preview}
      <div className={typeof preview === 'function' ? 'settings-split' : undefined}>
      <div className={`card ${typeof preview === 'function' ? '' : 'narrow'}`}>
        <div className={grouped ? 'color-grid' : 'sec-fields'}>
          {config.fields.map((f, i) => {
            if (f.type === 'heading') return <h3 className="form-section" key={`h${i}`} style={grouped ? { gridColumn: '1 / -1' } : undefined}>{f.label}</h3>;
            if (f.type === 'image') return <ImageUpload key={f.name} label={f.label} help={f.help} shape={f.shape} tag={f.tag} value={values[f.name]} folder={f.folder} onChange={(v) => setValue(f.name, v)} />;
            if (f.type === 'gallery') return <ImageGallery key={f.name} label={f.label} help={f.help} max={f.max} folder={f.folder} value={toList(values[f.name])} onChange={(l) => setValue(f.name, l.join('\n'))} />;
            if (f.type === 'file') return <FileUpload key={f.name} label={f.label} help={f.help} value={values[f.name]} folder={f.folder} onChange={(v) => setValue(f.name, v)} />;
            return <FormInput key={f.name} {...f} value={values[f.name]} onChange={setValue} />;
          })}
        </div>
      </div>
      {typeof preview === 'function' && <div className="settings-preview">{preview(values)}</div>}
      </div>
    </form>
  );
}
