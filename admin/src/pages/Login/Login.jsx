import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail, Package, Newspaper, Inbox, ShieldCheck } from 'lucide-react';
import { getLogo } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';

export default function Login() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && admin) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      toast.success('Welcome back!');
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <img src={getLogo()} alt="Spoonly - Smart Way to Eat" />
        <div className="auth-copy">
          <h2>Manage your whole website from one place.</h2>
          <p>Everything for your Spoonly website, in one simple admin panel.</p>
          <ul className="auth-points">
            <li><span><Package size={16} /></span>Products &amp; categories</li>
            <li><span><Newspaper size={16} /></span>Blogs, pages &amp; menus</li>
            <li><span><Inbox size={16} /></span>Customer messages</li>
          </ul>
        </div>
        <small>© {new Date().getFullYear()} Spoonly. All rights reserved.</small>
      </aside>

      <header className="auth-mhead">
        <span className="auth-mlogo"><img src={getLogo()} alt="Spoonly" /></span>
        <h2>Spoonly Admin</h2>
        <p>Manage products, blogs and messages</p>
      </header>

      <section className="auth-form-wrap">
        <form className="auth-card" onSubmit={submit}>
          <span className="auth-badge"><ShieldCheck size={14} /> Super Admin</span>
          <h1>Welcome back</h1>
          <p className="muted">Sign in to continue to your dashboard.</p>

          {error && <div className="alert error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-icon">
              <Mail size={16} />
              <input id="email" type="email" required autoComplete="username" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-icon">
              <Lock size={16} />
              <input id="password" type={show ? 'text' : 'password'} required autoComplete="current-password" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" />
              <button type="button" className="eye" onClick={() => setShow(!show)} tabIndex={-1}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="auth-row"><Link to="/forgot-password">Forgot password?</Link></div>

          <button className="btn btn-primary btn-block" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button>

        </form>
        <small className="auth-copy-m">© {new Date().getFullYear()} Spoonly. All rights reserved.</small>
      </section>
    </div>
  );
}
