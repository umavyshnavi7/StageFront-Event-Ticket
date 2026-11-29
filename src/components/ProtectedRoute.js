import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleHome = (user) => (user?.role === 'ADMIN' ? '/admin' : '/events');

// Blocks unauthenticated users — saves intended URL so login can redirect back
// adminOnly: blocks non-admins; userOnly: blocks admins (keeps them on /admin)
export function ProtectedRoute({ children, adminOnly = false, userOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="loading-spinner" />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/events" replace />;
  if (userOnly  && user.role === 'ADMIN') return <Navigate to="/admin" replace />;
  return children;
}

// Blocks logged-in users from visiting /login and /register
export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-spinner" />;
  if (user) return <Navigate to={roleHome(user)} replace />;
  return children;
}

// Redirects logged-in users away from landing page
export function LandingRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-spinner" />;
  if (user) return <Navigate to={roleHome(user)} replace />;
  return children;
}
