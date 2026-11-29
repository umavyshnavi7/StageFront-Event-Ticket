import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Ticket, AlertCircle, CheckCircle, ShieldCheck, User } from 'lucide-react';

const ERROR_MESSAGES = {
  EMAIL_NOT_FOUND: 'No account found with this email. Please sign up first.',
  WRONG_PASSWORD:  'Incorrect password. Please try again.',
};

export default function LoginPage() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const location   = useLocation();

  const redirectTo   = location.state?.from || null;
  const prefill      = location.state?.email      || '';
  const justSignedUp = location.state?.registered || false;
  const prefillRole  = location.state?.role        || 'USER';

  const [activeRole, setActiveRole] = useState(prefillRole);
  const [form, setForm]   = useState({ email: prefill, password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchRole = (role) => {
    setActiveRole(role);
    setError('');
    if (role === 'ADMIN') {
      setForm({ email: 'admin@stagefront.com', password: 'Admin@123' });
    } else {
      setForm({ email: prefill, password: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedIn = await login(form);
      toast.success(`Welcome back, ${loggedIn.name}!`);
      const home = loggedIn.role === 'ADMIN' ? '/admin' : '/events';
      // don't send admin to a user-only route and vice-versa
      const dest = redirectTo && loggedIn.role !== 'ADMIN' ? redirectTo : home;
      navigate(dest, { replace: true });
    } catch (err) {
      setError(ERROR_MESSAGES[err.message] || 'Something went wrong. Please try again.');
      if (err.message === 'EMAIL_NOT_FOUND') toast.error('You need to create an account first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-header">
          <Ticket size={40} color="#7c3aed" />
          <h1>StageFront</h1>
          <p>Sign in to your account</p>
        </div>

        {/* ── Role tabs ── */}
        <div className="role-tabs">
          <button
            type="button"
            className={`role-tab ${activeRole === 'USER' ? 'active' : ''}`}
            onClick={() => switchRole('USER')}
          >
            <User size={16} /> User
          </button>
          <button
            type="button"
            className={`role-tab ${activeRole === 'ADMIN' ? 'active admin' : ''}`}
            onClick={() => switchRole('ADMIN')}
          >
            <ShieldCheck size={16} /> Admin
          </button>
        </div>

        {/* ── Credentials info box ── */}
        {activeRole === 'ADMIN' ? (
          <div className="credentials-box credentials-admin">
            <div className="credentials-box-header">
              <ShieldCheck size={15} /> Admin Credentials
            </div>
            <div className="credentials-row"><span>Email</span><code>admin@stagefront.com</code></div>
            <div className="credentials-row"><span>Password</span><code>Admin@123</code></div>
            <p className="credentials-note">Admin can create, edit and delete events, and view all bookings.</p>
          </div>
        ) : (
          <div className="credentials-box credentials-user">
            <div className="credentials-box-header">
              <User size={15} /> User Account
            </div>
            <p className="credentials-note">Sign in with your registered email and password to browse events and book tickets.</p>
            <p className="credentials-note" style={{ marginTop: 4 }}>
              Don't have an account? <Link to="/register"><strong>Sign up first →</strong></Link>
            </p>
          </div>
        )}

        {justSignedUp && (
          <div className="auth-success-banner">
            <CheckCircle size={15} />
            Account created! Sign in with your new credentials.
          </div>
        )}

        {error && (
          <div className="auth-error-banner">
            <AlertCircle size={15} />
            <span>{error}</span>
            {error.includes('sign up') && (
              <Link to="/register" className="auth-error-link">Create account →</Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => { setForm({ ...form, email: e.target.value }); setError(''); }}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => { setForm({ ...form, password: e.target.value }); setError(''); }}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className={`btn-primary full-width ${activeRole === 'ADMIN' ? 'btn-admin' : ''}`} disabled={loading}>
            {loading ? 'Signing in...' : activeRole === 'ADMIN' ? '🔐 Sign In as Admin' : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register"><strong>Sign up</strong></Link>
        </p>
      </div>
    </div>
  );
}
