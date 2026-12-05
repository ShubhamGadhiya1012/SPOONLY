import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Container from '../../components/common/Container';
import PageHero from '../../components/common/PageHero';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import contactService from '../../services/contactService';
import { getErrorMessage } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import SocialLinks, { activeSocials } from '../../components/common/SocialLinks';

export default function Contact() {
  const { settings: s, waLink, hasWhatsApp } = useSite();
  const [params] = useSearchParams();
  const product = params.get('product');
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.title = 'Contact | Spoonly';
    if (product) setForm((f) => ({ ...f, subject: `Enquiry: ${product}` }));
  }, [product]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    setSending(true);
    try {
      const res = await contactService.send(form);
      setStatus({ type: 'success', text: res.message || 'Thank you! We will get back to you soon.' });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  const cards = [
    s.contact_phone && ['Phone', <a key="p" href={`tel:${s.contact_phone}`}>{s.contact_phone}</a>],
    s.contact_email && ['Email', <a key="e" href={`mailto:${s.contact_email}`}>{s.contact_email}</a>],
    s.contact_address && ['Address', <b key="a">{s.contact_address}</b>],
    s.working_hours && ['Working hours', <b key="h">{s.working_hours}</b>],
  ].filter(Boolean);

  return (
    <>
      <PageHero title="Contact us" subtitle="Questions, bulk orders or custom packs? Tell us what you need and we will reply soon." />
      <section className="page-body">
        <Container className="contact-grid">
          <div className="info-cards">
            {hasWhatsApp && (
              <div className="glass info-card">
                <span>Fastest way to reach us</span>
                <div><PrimaryButton href={waLink('Hi SPOONLY, I would like to know more.')} variant="wa">WhatsApp Inquiry</PrimaryButton></div>
              </div>
            )}
            {cards.map(([label, value]) => (
              <div className="glass info-card" key={label}><span>{label}</span>{value}</div>
            ))}
            <div className="glass info-card"><span>Company</span><b>{s.company_name}</b></div>
            {activeSocials(s).length > 0 && (
              <div className="glass info-card"><span>Follow us</span><SocialLinks settings={s} className="ct-social" /></div>
            )}
          </div>

          <form className="glass contact-form" onSubmit={submit}>
            {status.text && <div className={`notice ${status.type}`} role="status">{status.text}</div>}
            <div className="field-row">
              <label>Name *<input className="input" name="name" value={form.name} onChange={set} required autoComplete="name" /></label>
              <label>Email *<input className="input" name="email" type="email" value={form.email} onChange={set} required autoComplete="email" /></label>
            </div>
            <div className="field-row">
              <label>Phone<input className="input" name="phone" value={form.phone} onChange={set} autoComplete="tel" /></label>
              <label>Subject<input className="input" name="subject" value={form.subject} onChange={set} /></label>
            </div>
            <label>Message *<textarea className="input" name="message" rows="6" value={form.message} onChange={set} required /></label>
            <div><button className="btn btn-solid" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button></div>
          </form>
        </Container>
      </section>
    </>
  );
}
