import { useState, useEffect } from 'react';
import { getMyBookings, cancelBooking } from '../api/bookingService';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Ticket, XCircle, Calendar, MapPin, Clock, AlertTriangle } from 'lucide-react';

const CATEGORY_META = {
  CONCERT: { color: '#7c3aed', img: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400&q=80' },
  SPORTS:  { color: '#0ea5e9', img: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=400&q=80' },
  THEATER: { color: '#f59e0b', img: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=400&q=80' },
  DEFAULT: { color: '#6b7280', img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&q=80' },
};

const STATUS_CONFIG = {
  CONFIRMED: { bg: '#dcfce7', color: '#166534', label: 'Confirmed' },
  CANCELLED: { bg: '#fee2e2', color: '#991b1b', label: 'Cancelled' },
  PENDING:   { bg: '#fef9c3', color: '#854d0e', label: 'Pending'   },
  COMPLETED: { bg: '#f3f4f6', color: '#374151', label: 'Completed' },
};

// ── Cancel confirmation modal ─────────────────────────────────────────────────
function CancelModal({ booking, onConfirm, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-icon"><AlertTriangle size={36} color="#ef4444" /></div>
        <h3>Cancel Booking?</h3>
        <p>
          You are about to cancel <strong>{booking.eventName}</strong>.
          This action cannot be undone.
        </p>
        <p className="modal-ref">Ref: #{booking.id.slice(-8).toUpperCase()}</p>
        <div className="modal-actions">
          <button className="btn-outline" onClick={onClose}>Keep Booking</button>
          <button className="btn-danger" onClick={onConfirm}>Yes, Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function MyBookingsPage() {
  const [bookings, setBookings]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling]   = useState(false);

  const fetchBookings = () => {
    setLoading(true);
    getMyBookings()
      .then(({ data }) => setBookings(data))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelBooking(cancelTarget.id);
      toast.success('Booking cancelled successfully');
      setCancelTarget(null);
      fetchBookings();
    } catch {
      toast.error('Cancellation failed — please try again');
    } finally {
      setCancelling(false);
    }
  };

  const confirmed = bookings.filter((b) => b.status === 'CONFIRMED');
  const past      = bookings.filter((b) => b.status !== 'CONFIRMED');

  if (loading) return <div className="loading-spinner" />;

  return (
    <div className="page-container">
      {cancelTarget && (
        <CancelModal
          booking={cancelTarget}
          onConfirm={handleCancel}
          onClose={() => !cancelling && setCancelTarget(null)}
        />
      )}

      <div className="my-bookings-header">
        <div>
          <h1><Ticket size={26} /> My Tickets</h1>
          <p>{bookings.length} booking{bookings.length !== 1 ? 's' : ''} total</p>
        </div>
        <Link to="/events" className="btn-primary">Browse Events</Link>
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state">
          <Ticket size={56} color="#d1d5db" />
          <p>No bookings yet.</p>
          <Link to="/events" className="btn-primary" style={{ marginTop: 16 }}>Find Events</Link>
        </div>
      ) : (
        <>
          {confirmed.length > 0 && (
            <section className="bookings-section">
              <h2 className="bookings-section-title">Upcoming</h2>
              <div className="bookings-grid">
                {confirmed.map((b) => <BookingTicketCard key={b.id} booking={b} onCancel={() => setCancelTarget(b)} />)}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section className="bookings-section">
              <h2 className="bookings-section-title">Past / Cancelled</h2>
              <div className="bookings-grid">
                {past.map((b) => <BookingTicketCard key={b.id} booking={b} />)}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

// ── Ticket card ───────────────────────────────────────────────────────────────
function BookingTicketCard({ booking, onCancel }) {
  const meta   = CATEGORY_META[booking.eventCategory] || CATEGORY_META.DEFAULT;
  const status = STATUS_CONFIG[booking.status]        || STATUS_CONFIG.COMPLETED;
  const img    = booking.eventImage || meta.img;

  return (
    <div className={`ticket-card ${booking.status === 'CANCELLED' ? 'ticket-card-cancelled' : ''}`}>
      {/* Left — image strip */}
      <div className="ticket-card-img-strip" style={{ background: meta.color }}>
        <img src={img} alt={booking.eventName} className="ticket-card-img" />
        <div className="ticket-card-img-overlay" style={{ background: `${meta.color}99` }} />
        <span className="ticket-card-category">{booking.eventCategory}</span>
      </div>

      {/* Tear line */}
      <div className="ticket-tear" />

      {/* Right — details */}
      <div className="ticket-card-body">
        <div className="ticket-card-top">
          <h3>{booking.eventName}</h3>
          <span className="ticket-status-badge" style={{ background: status.bg, color: status.color }}>
            {status.label}
          </span>
        </div>

        <div className="ticket-card-meta">
          <span><MapPin size={13} /> {booking.venueName}</span>
          <span>
            <Calendar size={13} />
            {new Date(booking.eventDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
          <span>
            <Clock size={13} />
            {new Date(booking.eventDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <div className="ticket-card-seats">
          <Ticket size={13} color={meta.color} />
          <span>{booking.seats?.map((s) => `${s.row}${s.number}`).join(' · ')}</span>
        </div>

        <div className="ticket-card-footer">
          <div>
            <span className="ticket-ref">#{booking.id.slice(-8).toUpperCase()}</span>
            <span className="ticket-date">Booked {new Date(booking.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="ticket-price-cancel">
            <strong className="ticket-total">${booking.totalAmount?.toFixed(2)}</strong>
            {booking.status === 'CONFIRMED' && onCancel && (
              <button className="btn-danger-sm" onClick={onCancel}>
                <XCircle size={13} /> Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
