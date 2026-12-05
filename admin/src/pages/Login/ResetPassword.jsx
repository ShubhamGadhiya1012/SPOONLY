import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';
import authService from '../../services/authService';
import { getLogo } from '../../utils/helpers';
import { getErrorMessage } from '../../services/api';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) return setError('Password must be at least 6 characters');
    if (password !== confirm) return setError('Passwords do not match');
    setSubmitting(true);
    try {
      await authService.resetPassword(params.get('token'), password);
      toast.success('Password updated. Please login.');
      navigate('/login');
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
          <h1>Set new password</h1>
          <p className="muted">Choose a new password for your admin account.</p>
          {error && <div className="alert error">{error}</div>}

          <div className="form-group">
            <label>New password</label>
            <div className="input-icon"><Lock size={18} />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label>Confirm password</label>
            <div className="input-icon"><Lock size={18} />
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
            </div>
          </div>

          <button className="btn btn-primary btn-block" disabled={submitting}>{submitting ? 'Saving…' : 'Update password'}</button>
          <p className="auth-hint"><Link to="/login">Back to login</Link></p>
        </form>
      </section>
    </div>
  );
}
