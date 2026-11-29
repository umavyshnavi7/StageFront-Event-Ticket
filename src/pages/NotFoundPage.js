import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Ticket } from 'lucide-react';

export default function NotFoundPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user }  = useAuth();

  return (
    <div className="notfound-page">
      <div className="notfound-card">
        <div className="notfound-code">404</div>
        <Ticket size={48} color="#7c3aed" />
        <h1>Page Not Found</h1>
        <p>
          The page <code>{location.pathname}</code> doesn't exist or has been moved.
        </p>
        <div className="notfound-actions">
          <button className="btn-outline" onClick={() => navigate(-1)}>← Go Back</button>
          <button className="btn-primary" onClick={() => navigate(user ? '/events' : '/')}>
            {user ? 'Browse Events' : 'Go Home'}
          </button>
        </div>
      </div>
    </div>
  );
}
