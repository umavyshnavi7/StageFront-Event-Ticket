import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Ticket, AlertCircle, CheckCircle, Eye, EyeOff, ShieldCheck, User } from 'lucide-react';

function PasswordStrength({ password }) {
  if (!password) return null;
  const checks = [
    { label: 'At least 8 characters', pass: password.length >= 8 },
    { label: 'Contains a number',     pass: /\d/.test(password) },
    { label: 'Contains a letter',     pass: /[a-zA-Z]/.test(password) },
  ];
  const score  = checks.filter((c) => c.pass).length;
  const colors = ['#ef4444', '#f59e0b', '#22c55e'];
  const labels = ['Weak', 'Fair', 'Strong'];
  return (
    <div className="password-strength">
      <div className="strength-bars">
        {[0, 1, 2].map((i) => (
          <div key={i} className="strength-bar" style={{ background: i < score ? colors[score - 1] : '#e5e7eb' }} />
        ))}
      </div>
      <span style={{ color: colors[score - 1] || '#9ca3af', fontSize: 12 }}>{labels[score - 1] || ''}</span>
      <div className="strength-checks">
        {checks.map((c) => (
          <span key={c.label} className={`strength-check ${c.pass ? 'pass' : ''}`}>
            {c.pass ? <CheckCircle size={11} /> : <span className="dot" />} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [activeRole, setActiveRole] = useState('USER');
  const [form, setForm]         = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);
  const [showCPwd, setShowCPwd] = useState(false);

  const update = (field) => (e) => { setForm({ ...form, [field]: e.target.value }); setError(''); };

  const switchRole = (role) => { setActiveRole(role); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }

    setLoading(true);
    try {
      const { email, role } = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: activeRole,
      });
      toast.success(`${role === 'ADMIN' ? 'Admin' : 'User'} account created! Please sign in.`);
      navigate('/login', { state: { email, registered: true, role } });
    } catch (err) {
      if (err.message === 'EMAIL_EXISTS') {
        setError('An account with this email already exists. Please sign in instead.');
      } else {
        setError('Registration failed. Please try again.');
      }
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
          <p>Create your account</p>
        </div>

        {/* ── Role tabs ── */}
        <div className="role-tabs">
          <button
            type="button"
            className={`role-tab ${activeRole === 'USER' ? 'active' : ''}`}
            onClick={() => switchRole('USER')}
          >
            <User size={16} /> Register as User
          </button>
          <button
            type="button"
            className={`role-tab ${activeRole === 'ADMIN' ? 'active admin' : ''}`}
            onClick={() => switchRole('ADMIN')}
          >
            <ShieldCheck size={16} /> Register as Admin
          </button>
        </div>

        {/* ── Role info box ── */}
        {activeRole === 'ADMIN' ? (
          <div className="credentials-box credentials-admin">
            <div className="credentials-box-header"><ShieldCheck size={15} /> Admin Account</div>
            <ul className="role-perms">
              <li>✅ Create, edit and delete events</li>
              <li>✅ View all bookings and revenue</li>
              <li>✅ Access the Admin Dashboard</li>
              <li>✅ Manage event seat capacity</li>
            </ul>
          </div>
        ) : (
          <div className="credentials-box credentials-user">
            <div className="credentials-box-header"><User size={15} /> User Account</div>
            <ul className="role-perms">
              <li>✅ Browse all events</li>
              <li>✅ Book and cancel tickets</li>
              <li>✅ View your booking history</li>
            </ul>
          </div>
        )}

        {error && (
          <div className="auth-error-banner">
            <AlertCircle size={15} />
            <span>{error}</span>
            {error.includes('sign in instead') && (
              <Link to="/login" className="auth-error-link">Sign in →</Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" value={form.name} onChange={update('name')} placeholder="Jane Smith" required autoFocus />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-icon-wrap">
              <input
                type={showPwd ? 'text' : 'password'}
                value={form.password}
                onChange={update('password')}
                placeholder="Min 8 characters"
                required
              />
              <button type="button" className="input-icon-btn" onClick={() => setShowPwd((v) => !v)}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <PasswordStrength password={form.password} />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <div className="input-icon-wrap">
              <input
                type={showCPwd ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={update('confirmPassword')}
                placeholder="Repeat password"
                required
              />
              <button type="button" className="input-icon-btn" onClick={() => setShowCPwd((v) => !v)}>
                {showCPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {form.confirmPassword && form.password !== form.confirmPassword && (
              <span className="field-error">Passwords do not match</span>
            )}
          </div>

          <button
            type="submit"
            className={`btn-primary full-width ${activeRole === 'ADMIN' ? 'btn-admin' : ''}`}
            disabled={loading}
          >
            {loading
              ? 'Creating account...'
              : activeRole === 'ADMIN'
              ? '🔐 Create Admin Account'
              : 'Create User Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login"><strong>Sign in</strong></Link>
        </p>
      </div>
    </div>
  );
}
