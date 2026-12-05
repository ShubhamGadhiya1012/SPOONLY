import { Link } from 'react-router-dom';

// variant: solid (orange, main button) | ghost (outline) | wa (WhatsApp green)
// href: full web links open in a new tab, paths like /contact stay inside the site
export default function PrimaryButton({ to, href, onClick, children, variant = 'solid', type = 'button', disabled, className = '' }) {
  const cls = `btn btn-${variant} ${className}`.trim();
  const target = to || href;
  if (target && /^https?:|^mailto:|^tel:/.test(target)) {
    return <a href={target} className={cls} target={target.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{children}</a>;
  }
  if (target) return <Link to={target} className={cls}>{children}</Link>;
  return <button type={type} className={cls} onClick={onClick} disabled={disabled}>{children}</button>;
}
