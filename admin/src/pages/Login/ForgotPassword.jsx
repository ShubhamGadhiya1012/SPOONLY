import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import authService from '../../services/authService';
import { getLogo } from '../../utils/helpers';
import { getErrorMessage } from '../../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page single">
      <section className="auth-form-wrap">
        <form className="auth-card" onSubmit={submit}>
          <img className="auth-logo" src={getLogo()} alt="Spoonly" />
          <h1>Forgot password?</h1>
          <p className="muted">Enter your admin email and we will send you a reset link.</p>

          {error && <div className="alert error">{error}</div>}
          {sent && <div className="alert success">If this email is registered, a reset link has been sent. (No SMTP set? Check the backend terminal.)</div>}

          <div className="form-group">
            <label htmlFor="fp-email">Email</label>
            <div className="input-icon">
              <Mail size={18} />
              <input id="fp-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@spoonly.com" />
            </div>
          </div>

          <button className="btn btn-primary btn-block" disabled={submitting}>{submitting ? 'Sending…' : 'Send reset link'}</button>
          <p className="auth-hint"><Link to="/login"><ArrowLeft size={14} /> Back to login</Link></p>
        </form>
      </section>
    </div>
  );
}
