import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Ticket, Calendar } from 'lucide-react';

function getLocalUser(userId) {
  try {
    const users = JSON.parse(localStorage.getItem('sf_users') || '[]');
    return users.find((u) => u.id === userId) || null;
  } catch { return null; }
}

function getBookingCount(userId) {
  try {
    const bookings = JSON.parse(localStorage.getItem('sf_bookings') || '[]');
    return bookings.filter((b) => b.userId === userId && b.status === 'CONFIRMED').length;
  } catch { return 0; }
}

export default function ProfilePage() {
  const { user: tokenUser, logout } = useAuth();
  const navigate = useNavigate();

  const local        = getLocalUser(tokenUser?.sub);
  const bookingCount = getBookingCount(tokenUser?.sub);
  const name         = local?.name  || tokenUser?.name  || 'User';
  const email        = local?.email || tokenUser?.email || '';
  const role         = local?.role  || tokenUser?.role  || 'USER';
  const joined       = local?.createdAt ? new Date(local.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="page-container">
      <div className="profile-card">
        <div className="profile-avatar">{name[0].toUpperCase()}</div>
        <h2>{name}</h2>
        <p className="profile-role"><Shield size={14} /> {role}</p>

        <div className="profile-stats">
          <div className="profile-stat">
            <Ticket size={20} color="#7c3aed" />
            <strong>{bookingCount}</strong>
            <span>Active Tickets</span>
          </div>
          <div className="profile-stat">
            <Calendar size={20} color="#7c3aed" />
            <strong>{joined}</strong>
            <span>Member Since</span>
          </div>
        </div>

        <div className="profile-details">
          <p><User size={15} /> {name}</p>
          <p><Mail size={15} /> {email}</p>
        </div>

        <div className="profile-actions">
          <button className="btn-outline" onClick={() => navigate('/my-bookings')}>
            <Ticket size={15} /> My Tickets
          </button>
          <button className="btn-danger" onClick={handleLogout}>Sign Out</button>
        </div>
      </div>
    </div>
  );
}
