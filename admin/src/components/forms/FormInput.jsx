import { useEffect, useState } from 'react';
import { Instagram, Facebook, Linkedin, Youtube, Twitter, Pin, ExternalLink } from 'lucide-react';

const SOCIAL_ICONS = { instagram: Instagram, facebook: Facebook, linkedin: Linkedin, youtube: Youtube, twitter: Twitter, pinterest: Pin };

const HEX = /^#[0-9a-f]{6}$/i;
const gfont = (n) => `${encodeURIComponent(n).replace(/%20/g, '+')}:400,600,700`;

export const FONT_PAIRS = [
  { name: 'Luxury', h: 'Playfair Display', b: 'Inter' },
  { name: 'Elegant', h: 'Cormorant Garamond', b: 'Manrope' },
  { name: 'Modern', h: 'Montserrat', b: 'Open Sans' },
  { name: 'Friendly', h: 'Poppins', b: 'DM Sans' },
  { name: 'Tech', h: 'Space Grotesk', b: 'Inter' },
  { name: 'Clean', h: 'Sora', b: 'Manrope' },
  { name: 'Default', h: 'Outfit', b: 'Inter' },
];

function loadChipFonts(names) {
  const id = 'font-chips';
  let link = document.getElementById(id);
  if (!link) { link = document.createElement('link'); link.id = id; link.rel = 'stylesheet'; document.head.appendChild(link); }
  const all = new Set((link.dataset.n || '').split('|').filter(Boolean));
  names.forEach((n) => all.add(n));
  link.dataset.n = [...all].join('|');
  link.href = `https://fonts.googleapis.com/css?family=${[...all].map(gfont).join('%7C')}&display=swap`;
}

// Ready-made heading + body combinations: one click sets both fonts
export function FontPairs({ heading, body, onPick }) {
  useEffect(() => { loadChipFonts(FONT_PAIRS.flatMap((p) => [p.h, p.b])); }, []);
  return (
    <div className="form-group">
      <label>Font combinations <small>(heading + body)</small></label>
      <div className="pair-grid">
        {FONT_PAIRS.map((p) => (
          <button type="button" key={p.name} className={`pair-card ${heading === p.h && body === p.b ? 'on' : ''}`} onClick={() => onPick(p.h, p.b)}>
            <em>{p.name}</em>
            <strong style={{ fontFamily: `'${p.h}', serif` }}>Smart Way to Eat</strong>
            <span style={{ fontFamily: `'${p.b}', sans-serif` }}>Eco-friendly paper cutlery for every table.</span>
            <small>{p.h} + {p.b}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

// Click a font chip to choose it, or type any Google Font name and press Add
function FontPicker({ label, name, value, onChange, fonts = [], fallback }) {
  const [extra, setExtra] = useState([]);
  const [text, setText] = useState('');
  const all = [...fonts, ...extra, ...(value && ![...fonts, ...extra].includes(value) && value !== fallback ? [value] : [])];
  const names = [...new Set([fallback, ...all].filter(Boolean))];

  // load every chip in its own font so the chip shows how it looks
  useEffect(() => { loadChipFonts(names); }, [names.join('|')]); // eslint-disable-line

  const add = () => {
    const n = text.trim();
    if (!n) return;
    if (!names.includes(n)) setExtra((e) => [...e, n]);
    onChange(name, n);
    setText('');
  };

  return (
    <div className="form-group font-picker">
      {label && <label>{label}</label>}
      <div className="font-chips">
        {fallback && (
          <button type="button" className={`font-chip default ${value === fallback ? 'on' : ''}`} onClick={() => onChange(name, fallback)} title="Default font">
            Default <small>{fallback}</small>
          </button>
        )}
        {names.filter((n) => n !== fallback).map((n) => (
          <button type="button" key={n} className={`font-chip ${value === n ? 'on' : ''}`} style={{ fontFamily: `'${n}', system-ui, sans-serif` }} onClick={() => onChange(name, n)}>{n}</button>
        ))}
      </div>
      <div className="font-add">
        <input value={text} placeholder="Add another Google Font, e.g. Lora" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button type="button" className="btn btn-light btn-sm" onClick={add}>Add</button>
      </div>
      <div className="font-sample" style={{ fontFamily: `'${value || fallback}', system-ui, sans-serif` }}>The quick brown fox — Smart Way to Eat. 0123456789</div>
    </div>
  );
}

export default function FormInput({
  fonts, fallback, base, icon, counter,
  label, name, type = 'text', value, onChange, options = [], required, placeholder, help, rows = 4, min, max, disabled, suggestions,
}) {
  if (type === 'font') return <FontPicker label={label} name={name} value={value} onChange={onChange} fonts={fonts} fallback={fallback} />;
  const id = `field-${name}`;
  const common = {
    id, name, disabled, required,
    value: value ?? '',
    onChange: (e) => onChange(name, e.target.value),
  };

  let control;
  if (base) {
    // social link: starts from the platform's own address; only the page name is left to type
    const Icon = SOCIAL_ICONS[icon] || ExternalLink;
    const fix = (raw) => {
      let t = String(raw || '').trim();
      if (!t || t === base) return '';
      if (!/^https?:\/\//i.test(t)) t = base + t.replace(/^@/, '').replace(/^\/+/, '');
      return t;
    };
    control = (
      <div className="input-icon">
        <Icon size={15} />
        <input {...common} type="url" placeholder={`${base}yourpage`} onFocus={() => { if (!value) onChange(name, base); }} onBlur={() => onChange(name, fix(value))} />
      </div>
    );
  } else if (type === 'textarea') {
    control = <textarea {...common} rows={rows} placeholder={placeholder} />;
  } else if (type === 'select') {
    control = (
      <select {...common}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={String(o.value)}>{o.label}</option>)}
      </select>
    );
  } else if (type === 'color') {
    // the colour picker and the hex box edit the same value
    control = (
      <div className="color-input">
        <input type="color" value={HEX.test(value || '') ? value : '#000000'} onChange={(e) => onChange(name, e.target.value.toUpperCase())} aria-label={`${label} picker`} />
        <input {...common} type="text" placeholder="#17A8CE" maxLength={7} />
      </div>
    );
  } else if (type === 'range') {
    control = (
      <div className="range-row">
        <input {...common} type="range" min={min} max={max} />
        <b>{value || 0}px</b>
      </div>
    );
  } else {
    control = (
      <>
        <input {...common} type={type} placeholder={placeholder} min={min} max={max} step={type === 'number' ? 'any' : undefined} list={suggestions ? `${id}-list` : undefined} />
        {suggestions && <datalist id={`${id}-list`}>{suggestions.map((o) => <option key={o} value={o} />)}</datalist>}
      </>
    );
  }

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={id}>
          {label}
          {required && <span className="req"> *</span>}
        </label>
      )}
      {control}
      {counter && (() => { const n = String(value || '').length; const st = n === 0 ? '' : n > counter.max ? 'over' : n >= counter.min ? 'good' : 'short'; return <div className={`counter ${st}`}><span style={{ width: `${Math.min(100, (n / counter.max) * 100)}%` }} /><b>{n} / {counter.max}</b></div>; })()}
      {help && <small className="help">{help}</small>}
    </div>
  );
}
