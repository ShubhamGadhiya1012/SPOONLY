import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { getLogo } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';

export default function Login() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: 'admin@spoonly.com', password: '' });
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
        <div>
          <h2>Manage your whole website from one place.</h2>
          <p>Products, blogs, pages, menus, media and customer messages — all in your Spoonly admin panel.</p>
        </div>
        <small>© {new Date().getFullYear()} Spoonly. All rights reserved.</small>
      </aside>

      <section className="auth-form-wrap">
        <form className="auth-card" onSubmit={submit}>
          <img className="auth-logo mobile-only" src={getLogo()} alt="Spoonly" />
          <h1>Admin Login</h1>
          <p className="muted">Sign in to continue to your dashboard.</p>

          {error && <div className="alert error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-icon">
              <Mail size={18} />
              <input id="email" type="email" required autoComplete="username" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="admin@spoonly.com" />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-icon">
              <Lock size={18} />
              <input id="password" type={show ? 'text' : 'password'} required autoComplete="current-password" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" />
              <button type="button" className="eye" onClick={() => setShow(!show)} tabIndex={-1}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="auth-row"><Link to="/forgot-password">Forgot password?</Link></div>

          <button className="btn btn-primary btn-block" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button>

          <p className="auth-hint">Demo: <b>admin@spoonly.com</b> / <b>Admin@123</b></p>
        </form>
      </section>
    </div>
  );
}
