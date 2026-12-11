import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import contactService from '../../services/contactService';
import { getErrorMessage } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { getOffices, telHref, webHref, webText } from '../../utils/helpers';
import SocialLinks, { activeSocials } from '../../components/common/SocialLinks';
import '../../styles/contact.css';

// Contact page: quick-contact tiles (call / WhatsApp / email / visit), then the enquiry form next to a dark info panel with a map.
// All details come from Admin -> Settings (Contact Info, Social Links). The form posts to /contacts (Admin -> Messages).
const ico = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const I = {
  phone: <svg {...ico}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>,
  mail: <svg {...ico}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>,
  pin: <svg {...ico}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
  web: <svg {...ico}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></svg>,
  clock: <svg {...ico}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  user: <svg {...ico}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>,
  chat: <svg {...ico}><path d="M4 5h16v11H9l-5 4z" /></svg>,
  send: <svg {...ico}><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" /></svg>,
  check: <svg {...ico} strokeWidth={2.2}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  wa: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" /></svg>,
};
const TOPICS = ['Bulk order', 'Custom pack', 'Sample request', 'General question'];
const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };
const MAX = 1000;

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = 'Please enter your name';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email address';
  if (f.phone.trim() && f.phone.replace(/\D/g, '').length < 8) e.phone = 'Enter a valid phone number';
  if (f.message.trim().length < 5) e.message = 'Please write a short message';
  return e;
}

export default function Contact() {
  const { settings: s, waLink, hasWhatsApp } = useSite();
  const [params] = useSearchParams();
  const product = params.get('product');
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState('');
  const top = useRef(null);
  const [oi, setOi] = useState(0);

  useEffect(() => {
    document.title = `Contact | ${s.site_name || 'Spoonly'}`;
  }, []); // eslint-disable-line
  useEffect(() => {
    if (product) setForm((f) => ({ ...f, subject: `Enquiry: ${product}` }));
  }, [product]);

  const set = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    if (touched[e.target.name]) setErrors(validate(next));
  };
  const blur = (e) => { setTouched((t) => ({ ...t, [e.target.name]: true })); setErrors(validate(form)); };
  const err = (k) => touched[k] && errors[k];

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    setTouched({ name: 1, email: 1, phone: 1, message: 1 });
    if (Object.keys(v).length) {
      document.querySelector('.ct-field.has-error input, .ct-field.has-error textarea')?.focus();
      return;
    }
    setError('');
    setSending(true);
    try {
      const res = await contactService.send(form);
      setDone(res.message || 'Thank you! We will get back to you soon.');
      setForm(EMPTY); setTouched({}); setErrors({});
      top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (ex) {
      setError(getErrorMessage(ex));
    } finally {
      setSending(false);
    }
  };

  const waText = useMemo(() => {
    const bits = [`Hi ${s.site_name || 'SPOONLY'}, I would like to know more.`];
    if (form.subject) bits.push(`Topic: ${form.subject}`);
    if (form.message.trim()) bits.push(form.message.trim());
    if (form.name.trim()) bits.push(`- ${form.name.trim()}`);
    return bits.join('\n');
  }, [form, s.site_name]);

  const offices = getOffices(s);
  const office = offices[Math.min(oi, offices.length - 1)] || {};
  const rows = [
    office.phone && { k: 'Call us', v: office.phone, href: telHref(office.phone), icon: I.phone },
    hasWhatsApp && { k: 'WhatsApp', v: 'Chat with us', href: waLink('Hi SPOONLY, I would like to know more.'), icon: I.wa, ext: true },
    office.email && { k: 'Email us', v: office.email, href: `mailto:${office.email}`, icon: I.mail },
    office.website && { k: 'Website', v: webText(office.website), href: webHref(office.website), icon: I.web, ext: true },
    office.address && { k: 'Visit us', v: office.address, icon: I.pin },
    s.working_hours && { k: 'Working hours', v: s.working_hours, icon: I.clock },
  ].filter(Boolean);
  const mapSrc = office.address ? `https://maps.google.com/maps?q=${encodeURIComponent(office.address)}&output=embed` : '';
  const mapLink = office.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.address)}` : '';

  // called as a function (not <Field/>) so the inputs keep focus while typing
  const field = ({ name, label, icon, req, ...p }) => (
    <label key={name} className={`ct-field ${err(name) ? 'has-error' : ''} ${form[name] ? 'has-value' : ''}`}>
      <span className="ct-label">{label}{req && <i aria-hidden="true"> *</i>}</span>
      <span className="ct-box">
        {icon}
        <input name={name} value={form[name]} onChange={set} onBlur={blur} aria-invalid={Boolean(err(name))} {...p} />
      </span>
      {err(name) && <em role="alert">{errors[name]}</em>}
    </label>
  );

  return (
    <div className="ct">
      <header className="ct-hero">
        <div className="ct-wrap">
          <span className="ct-eyebrow">Contact us</span>
          <h1>Let&apos;s talk about your order</h1>
          <p>Bulk orders, custom packs or a quick question? Send us a message and we will reply soon.</p>
        </div>
      </header>

      <div className="ct-wrap">
        <div className="ct-shell" ref={top}>
          {/* left: dark info panel */}
          <aside className="ct-info">
            <h2>Get in touch</h2>
            <p className="ct-info-sub">Reach us the way that suits you best.</p>
            {offices.length > 1 && (
              <div className="ct-offices" role="tablist" aria-label="Our offices">
                {offices.map((o, n) => (
                  <button type="button" role="tab" key={o.key} aria-selected={n === oi} className={n === oi ? 'on' : ''} onClick={() => setOi(n)}>{o.label}</button>
                ))}
              </div>
            )}
            <ul className="ct-rows">
              {rows.map((r) => (
                <li key={r.k}>
                  <span className="ct-ico">{r.icon}</span>
                  <div>
                    <small>{r.k}</small>
                    {r.href
                      ? <a href={r.href} {...(r.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{r.v}</a>
                      : <p>{r.v}</p>}
                  </div>
                </li>
              ))}
            </ul>
            {activeSocials(s).length > 0 && (
              <div className="ct-follow"><small>Follow us</small><SocialLinks settings={s} className="ct-social" /></div>
            )}
          </aside>

          {/* right: the form */}
          <section className="ct-form-card" aria-label="Send us a message">
            {done ? (
              <div className="ct-done" role="status">
                <span className="ct-done-ico">{I.check}</span>
                <h2>Message sent</h2>
                <p>{done}</p>
                <div className="ct-done-btns">
                  <button type="button" className="ct-btn ct-btn-p" onClick={() => setDone('')}>Send another message</button>
                  <Link to="/products" className="ct-btn ct-btn-o">Browse products</Link>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="ct-form-head">
                  <h2>Send us a message</h2>
                  <p>Fields marked * are required.</p>
                </div>
                {error && <div className="ct-alert" role="alert">{error}</div>}

                <div className="ct-topics" role="group" aria-label="What is it about?">
                  {TOPICS.map((t) => (
                    <button type="button" key={t} className={form.subject === t ? 'on' : ''} aria-pressed={form.subject === t}
                      onClick={() => setForm((f) => ({ ...f, subject: f.subject === t ? '' : t }))}>{t}</button>
                  ))}
                </div>

                <div className="ct-row">
                  {field({ name: 'name', label: 'Your name', req: true, icon: I.user, autoComplete: 'name', placeholder: 'Full name' })}
                  {field({ name: 'email', label: 'Email', req: true, icon: I.mail, type: 'email', inputMode: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}
                </div>
                <div className="ct-row">
                  {field({ name: 'phone', label: 'Phone', icon: I.phone, type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: 'Optional' })}
                  {field({ name: 'subject', label: 'Subject', icon: I.chat, maxLength: 150, placeholder: 'What is it about?' })}
                </div>

                <label className={`ct-field ${err('message') ? 'has-error' : ''}`}>
                  <span className="ct-label">Message<i aria-hidden="true"> *</i></span>
                  <span className="ct-box ct-box-area">
                    <textarea name="message" rows="5" maxLength={MAX} value={form.message} onChange={set} onBlur={blur} aria-invalid={Boolean(err('message'))}
                      placeholder="Tell us what you need: product, quantity, delivery city…" />
                  </span>
                  <span className="ct-meta">
                    {err('message') ? <em role="alert">{errors.message}</em> : <span />}
                    <small>{form.message.length}/{MAX}</small>
                  </span>
                </label>

                <div className="ct-actions">
                  <button className="ct-btn ct-btn-p" disabled={sending}>
                    {sending ? <><span className="ct-spin" aria-hidden="true" />Sending…</> : <>Send message {I.send}</>}
                  </button>
                  {hasWhatsApp && (
                    <a className="ct-btn ct-btn-wa" href={waLink(waText)} target="_blank" rel="noopener noreferrer">{I.wa}Send on WhatsApp</a>
                  )}
                </div>
              </form>
            )}
          </section>
        </div>

        {mapSrc && (
          <div className="ct-map">
            <iframe key={mapSrc} title="Our location" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            <a href={mapLink} target="_blank" rel="noopener noreferrer">{I.pin}Open in Google Maps <span aria-hidden="true">↗</span></a>
          </div>
        )}
      </div>
    </div>
  );
}
