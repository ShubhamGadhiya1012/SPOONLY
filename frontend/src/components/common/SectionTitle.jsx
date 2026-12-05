export default function SectionTitle({ title, subtitle, align = 'left', dark = false }) {
  return (
    <div className={`sec-head ${align === 'center' ? 'center' : ''} ${dark ? 'dark-head' : ''}`} data-reveal>
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
