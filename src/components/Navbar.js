import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Ticket, LogOut, User, Calendar, LayoutDashboard, ShieldCheck } from 'lucide-react';

const navLinkClass = ({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin  = user?.role === 'ADMIN';

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className={`navbar ${isAdmin ? 'navbar-admin' : ''}`}>
      <NavLink to={user ? (isAdmin ? '/admin' : '/events') : '/'} className="navbar-brand">
        <Ticket size={24} />
        <span>StageFront</span>
        {isAdmin && <span className="navbar-admin-badge"><ShieldCheck size={12} /> Admin</span>}
      </NavLink>

      <div className="navbar-links">
        {user ? (
          <>
            {isAdmin ? (
              <>
                <NavLink to="/admin"  className={navLinkClass}><LayoutDashboard size={16} /><span>Dashboard</span></NavLink>
                <NavLink to="/events" className={navLinkClass}><Calendar size={16} /><span>Events</span></NavLink>
              </>
            ) : (
              <>
                <NavLink to="/events"      className={navLinkClass}><Calendar size={16} /><span>Events</span></NavLink>
                <NavLink to="/my-bookings" className={navLinkClass}><Ticket size={16} /><span>My Tickets</span></NavLink>
              </>
            )}
            <NavLink to="/profile" className={navLinkClass}><User size={16} /><span>{user.name || user.email}</span></NavLink>
            <button onClick={handleLogout} className="btn-ghost"><LogOut size={16} /><span>Logout</span></button>
          </>
        ) : (
          <>
            <NavLink to="/login"    className="btn-outline">Login</NavLink>
            <NavLink to="/register" className="btn-primary">Sign Up Free</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
