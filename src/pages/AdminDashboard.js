import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getEvents, deleteEvent } from '../api/eventService';
import { mockGetAdminStats } from '../api/mockData';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, Calendar, Ticket, Users, DollarSign,
  PlusCircle, Pencil, Trash2, AlertTriangle, TrendingUp,
  Eye,
} from 'lucide-react';

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color, sub }) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-icon" style={{ background: `${color}22`, color }}>{icon}</div>
      <div className="admin-stat-body">
        <span className="admin-stat-label">{label}</span>
        <strong className="admin-stat-value">{value}</strong>
        {sub && <span className="admin-stat-sub">{sub}</span>}
      </div>
    </div>
  );
}

// ── Delete confirm modal ──────────────────────────────────────────────────────
function DeleteModal({ event, onConfirm, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-icon"><AlertTriangle size={36} color="#ef4444" /></div>
        <h3>Delete Event?</h3>
        <p>You are about to permanently delete <strong>{event.name}</strong>. This cannot be undone.</p>
        <div className="modal-actions">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete Event</button>
        </div>
      </div>
    </div>
  );
}

// ── Main dashboard ────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate      = useNavigate();
  const [events, setEvents]       = useState([]);
  const [stats, setStats]         = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [deleting, setDeleting]   = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getEvents({})
      .then(({ data }) => { setEvents(data); setStats(mockGetAdminStats()); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteEvent(deleteTarget.id);
      toast.success(`"${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      load();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const CATEGORY_COLORS = { CONCERT: '#7c3aed', SPORTS: '#0ea5e9', THEATER: '#f59e0b' };

  return (
    <div className="page-container">
      {deleteTarget && (
        <DeleteModal
          event={deleteTarget}
          onConfirm={handleDelete}
          onClose={() => !deleting && setDeleteTarget(null)}
        />
      )}

      {/* ── Header ── */}
      <div className="admin-header">
        <div className="admin-header-left">
          <LayoutDashboard size={28} color="#7c3aed" />
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage events, monitor bookings and revenue</p>
          </div>
        </div>
        <Link to="/admin/events/new" className="btn-primary">
          <PlusCircle size={16} /> Create Event
        </Link>
      </div>

      {/* ── Stats ── */}
      {stats && (
        <div className="admin-stats-grid">
          <StatCard icon={<Calendar size={22} />}    label="Total Events"    value={stats.totalEvents}   color="#7c3aed" />
          <StatCard icon={<Ticket size={22} />}      label="Confirmed Bookings" value={stats.totalBookings} color="#0ea5e9" />
          <StatCard icon={<DollarSign size={22} />}  label="Total Revenue"   value={`$${stats.totalRevenue.toLocaleString()}`} color="#22c55e" sub="from confirmed bookings" />
          <StatCard icon={<Users size={22} />}       label="Registered Users" value={stats.totalUsers}   color="#f59e0b" />
        </div>
      )}

      {/* ── Events Table ── */}
      <div className="admin-section">
        <div className="admin-section-header">
          <h2><Calendar size={18} /> Events</h2>
          <span className="admin-count">{events.length} total</span>
        </div>

        {loading ? (
          <div className="loading-spinner" />
        ) : events.length === 0 ? (
          <div className="empty-state">
            <p>No events yet. <Link to="/admin/events/new">Create your first event →</Link></p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Venue</th>
                  <th>Seats</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td>
                      <div className="admin-event-name">
                        <img
                          src={ev.imageUrl || 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=80&q=60'}
                          alt={ev.name}
                          className="admin-event-thumb"
                        />
                        <span>{ev.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className="event-category-badge" style={{ background: CATEGORY_COLORS[ev.category] || '#6b7280' }}>
                        {ev.category}
                      </span>
                    </td>
                    <td className="admin-td-muted">
                      {new Date(ev.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="admin-td-muted admin-td-venue">{ev.venue}</td>
                    <td>
                      <div className="admin-seats-cell">
                        <div className="mini-bar">
                          <div
                            className="mini-bar-fill"
                            style={{
                              width: `${Math.round((ev.availableSeats / ev.totalSeats) * 100)}%`,
                              background: ev.availableSeats === 0 ? '#ef4444' : ev.availableSeats < ev.totalSeats * 0.2 ? '#f59e0b' : '#22c55e',
                            }}
                          />
                        </div>
                        <span>{ev.availableSeats}/{ev.totalSeats}</span>
                      </div>
                    </td>
                    <td><strong>${ev.minPrice}</strong></td>
                    <td>
                      <div className="admin-actions-cell">
                        <button className="admin-btn-view"   onClick={() => navigate(`/events/${ev.id}`)} title="View"><Eye size={14} /></button>
                        <button className="admin-btn-edit"   onClick={() => navigate(`/admin/events/${ev.id}/edit`)} title="Edit"><Pencil size={14} /></button>
                        <button className="admin-btn-delete" onClick={() => setDeleteTarget(ev)} title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Recent Bookings ── */}
      {stats?.recentBookings?.length > 0 && (
        <div className="admin-section">
          <div className="admin-section-header">
            <h2><TrendingUp size={18} /> Recent Bookings</h2>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Ref</th><th>Event</th><th>Seats</th><th>Amount</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                {stats.recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td><code className="booking-ref-code">#{b.id.slice(-8).toUpperCase()}</code></td>
                    <td>{b.eventName}</td>
                    <td>{b.seats?.length || 0}</td>
                    <td><strong>${b.totalAmount?.toFixed(2)}</strong></td>
                    <td>
                      <span className={`admin-status-badge admin-status-${b.status.toLowerCase()}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="admin-td-muted">
                      {new Date(b.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
