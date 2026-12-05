const HEX = /^#[0-9a-f]{6}$/i;

export default function FormInput({
  label, name, type = 'text', value, onChange, options = [], required, placeholder, help, rows = 4, min, max, disabled, suggestions,
}) {
  const id = `field-${name}`;
  const common = {
    id, name, disabled, required,
    value: value ?? '',
    onChange: (e) => onChange(name, e.target.value),
  };

  let control;
  if (type === 'textarea') {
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
      {help && <small className="help">{help}</small>}
    </div>
  );
}
