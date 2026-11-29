import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEvent, getEventSeats } from '../api/eventService';
import { holdSeats, createBooking } from '../api/bookingService';
import { useAuth } from '../context/AuthContext';
import SeatMap from '../components/SeatMap';
import toast from 'react-hot-toast';
import {
  MapPin, Calendar, Clock, ShoppingCart, Timer,
  CheckCircle, Ticket, ChevronRight, CreditCard, Lock,
} from 'lucide-react';

const HOLD_TIMEOUT_SECONDS = 300;

const CATEGORY_META = {
  CONCERT: { img: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=80', color: '#7c3aed' },
  SPORTS:  { img: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200&q=80', color: '#0ea5e9' },
  THEATER: { img: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1200&q=80', color: '#f59e0b' },
  DEFAULT: { img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200&q=80', color: '#6b7280' },
};

const STEPS = ['Select Seats', 'Payment', 'Confirm', 'Done'];

function StepIndicator({ current }) {
  return (
    <div className="step-indicator">
      {STEPS.map((label, i) => (
        <div key={label} className="step-item">
          <div className={`step-circle ${i < current ? 'done' : i === current ? 'active' : ''}`}>
            {i < current ? <CheckCircle size={15} /> : i + 1}
          </div>
          <span className={`step-label ${i === current ? 'active' : ''}`}>{label}</span>
          {i < STEPS.length - 1 && <ChevronRight size={14} className="step-arrow" />}
        </div>
      ))}
    </div>
  );
}

// ── Payment form with basic card validation ───────────────────────────────────
function PaymentForm({ total, onBack, onPay, loading }) {
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [errors, setErrors] = useState({});

  const fmt = {
    number: (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(),
    expiry: (v) => {
      const d = v.replace(/\D/g, '').slice(0, 4);
      return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    },
    cvv: (v) => v.replace(/\D/g, '').slice(0, 4),
  };

  const update = (field) => (e) => {
    const val = fmt[field] ? fmt[field](e.target.value) : e.target.value;
    setCard((c) => ({ ...c, [field]: val }));
    setErrors((er) => ({ ...er, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!card.name.trim()) e.name = 'Name is required';
    if (card.number.replace(/\s/g, '').length < 16) e.number = 'Enter a valid 16-digit card number';
    if (!/^\d{2}\/\d{2}$/.test(card.expiry)) e.expiry = 'Use MM/YY format';
    if (card.cvv.length < 3) e.cvv = 'CVV must be 3–4 digits';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onPay();
  };

  return (
    <div className="payment-panel">
      <div className="payment-header">
        <CreditCard size={22} color="#7c3aed" />
        <h2>Payment Details</h2>
        <span className="secure-badge"><Lock size={12} /> Secure</span>
      </div>

      <form onSubmit={handleSubmit} className="payment-form" noValidate>
        <div className="form-group">
          <label>Cardholder Name</label>
          <input
            type="text" value={card.name} onChange={update('name')}
            placeholder="Jane Smith" autoComplete="cc-name"
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label>Card Number</label>
          <div className="card-input-wrap">
            <input
              type="text" value={card.number} onChange={update('number')}
              placeholder="1234 5678 9012 3456" autoComplete="cc-number"
            />
            <span className="card-icons">💳</span>
          </div>
          {errors.number && <span className="field-error">{errors.number}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Expiry Date</label>
            <input
              type="text" value={card.expiry} onChange={update('expiry')}
              placeholder="MM/YY" autoComplete="cc-exp"
            />
            {errors.expiry && <span className="field-error">{errors.expiry}</span>}
          </div>
          <div className="form-group">
            <label>CVV</label>
            <input
              type="text" value={card.cvv} onChange={update('cvv')}
              placeholder="•••" autoComplete="cc-csc"
            />
            {errors.cvv && <span className="field-error">{errors.cvv}</span>}
          </div>
        </div>

        <div className="payment-total-row">
          <span>Amount to charge</span>
          <strong>${total.toFixed(2)}</strong>
        </div>

        <div className="confirm-actions">
          <button type="button" className="btn-outline" onClick={onBack}>← Back</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Processing...' : <><Lock size={14} /> Pay ${total.toFixed(2)}</>}
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent]               = useState(null);
  const [seats, setSeats]               = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [holdId, setHoldId]             = useState(null);
  const [holdTimer, setHoldTimer]       = useState(0);
  const [step, setStep]                 = useState(0); // 0 select | 1 payment | 2 confirm | 3 done
  const [booking, setBooking]           = useState(null);
  const [loading, setLoading]           = useState(false);

  const fetchSeats = useCallback(() => {
    getEventSeats(id).then(({ data }) => setSeats(data)).catch(() => {});
  }, [id]);

  useEffect(() => {
    getEvent(id).then(({ data }) => setEvent(data)).catch(() => toast.error('Event not found'));
    fetchSeats();
  }, [id, fetchSeats]);

  // Hold countdown
  useEffect(() => {
    if (!holdTimer) return;
    const iv = setInterval(() => {
      setHoldTimer((t) => {
        if (t <= 1) {
          clearInterval(iv);
          toast.error('Hold expired — please reselect your seats.');
          setHoldId(null); setSelectedSeats([]); setStep(0); fetchSeats();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [holdTimer, fetchSeats]);

  const toggleSeat = (seatId) =>
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );

  const handleHold = async () => {
    if (!user) return navigate('/login');
    if (selectedSeats.length === 0) return toast.error('Select at least one seat');
    setLoading(true);
    try {
      const { data } = await holdSeats({ eventId: id, seatIds: selectedSeats });
      setHoldId(data.holdId);
      setHoldTimer(HOLD_TIMEOUT_SECONDS);
      setStep(1);
      toast.success(`${selectedSeats.length} seat(s) held for 5 minutes`);
    } catch (err) {
      toast.error(err.message || 'Could not hold seats — try again');
      fetchSeats();
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    setLoading(true);
    // Simulate payment processing delay
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setStep(2);
  };

  const handleConfirmBooking = async () => {
    setLoading(true);
    try {
      const { data } = await createBooking({ eventId: id, seatIds: selectedSeats, holdId });
      setBooking(data);
      setHoldTimer(0);
      setStep(3);
      toast.success('Booking confirmed! 🎉');
    } catch (err) {
      toast.error(err.message || 'Booking failed — please try again');
    } finally {
      setLoading(false);
    }
  };

  const selectedSeatDetails = seats.filter((s) => selectedSeats.includes(s.id));
  const totalPrice = selectedSeatDetails.reduce((sum, s) => sum + s.price, 0);
  const meta = CATEGORY_META[event?.category] || CATEGORY_META.DEFAULT;

  if (!event) return <div className="loading-spinner" />;

  return (
    <div className="event-detail-page">

      {/* ── Banner ── */}
      <div className="event-banner">
        <img src={event.imageUrl || meta.img} alt={event.name} className="event-banner-img" />
        <div className="event-banner-overlay" style={{ background: `linear-gradient(to right, ${meta.color}ee 0%, ${meta.color}88 50%, transparent 100%)` }} />
        <div className="event-banner-content">
          <span className="event-category-badge" style={{ background: meta.color }}>{event.category}</span>
          <h1>{event.name}</h1>
          <div className="event-banner-meta">
            <span><MapPin size={15} /> {event.venue}</span>
            <span><Calendar size={15} /> {new Date(event.eventDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
            <span><Clock size={15} /> {new Date(event.eventDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          {event.description && <p className="event-banner-desc">{event.description}</p>}
        </div>
      </div>

      <div className="page-container">
        <StepIndicator current={step} />

        {/* ── STEP 0: Select Seats ── */}
        {step === 0 && (
          <>
            <div className="section-heading">
              <h2>Select Your Seats</h2>
              <p>Click available seats to add them to your order. Max 8 per booking.</p>
            </div>
            <SeatMap seats={seats} selectedSeats={selectedSeats} onToggle={toggleSeat} maxSelect={8} />
            {selectedSeats.length > 0 && (
              <div className="booking-summary-bar">
                <div className="summary-bar-left">
                  <ShoppingCart size={18} />
                  <span>{selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''} selected</span>
                  <strong className="summary-price">${totalPrice.toFixed(2)}</strong>
                </div>
                <button className="btn-primary" onClick={handleHold} disabled={loading}>
                  {loading ? 'Holding...' : 'Continue to Payment →'}
                </button>
              </div>
            )}
          </>
        )}

        {/* ── STEP 1: Payment ── */}
        {step === 1 && (
          <div className="booking-two-col">
            <PaymentForm
              total={totalPrice}
              onBack={() => { setStep(0); setHoldTimer(0); setHoldId(null); }}
              onPay={handlePay}
              loading={loading}
            />
            <OrderSidebar event={event} meta={meta} selectedSeats={selectedSeats} selectedSeatDetails={selectedSeatDetails} totalPrice={totalPrice} holdTimer={holdTimer} />
          </div>
        )}

        {/* ── STEP 2: Confirm ── */}
        {step === 2 && (
          <div className="booking-two-col">
            <div className="confirm-panel">
              <div className="hold-timer">
                <Timer size={16} />
                Seats held for <strong>{Math.floor(holdTimer / 60)}:{String(holdTimer % 60).padStart(2, '0')}</strong>
              </div>
              <h2>Review Your Order</h2>
              <table className="booking-table">
                <thead><tr><th>Seat</th><th>Section</th><th>Row</th><th>Price</th></tr></thead>
                <tbody>
                  {selectedSeatDetails.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.row}{s.number}</strong></td>
                      <td>{s.section}</td>
                      <td>{s.row}</td>
                      <td>${s.price.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3}><strong>Total</strong></td>
                    <td><strong>${totalPrice.toFixed(2)}</strong></td>
                  </tr>
                </tfoot>
              </table>
              <div className="confirm-actions">
                <button className="btn-outline" onClick={() => setStep(1)}>← Back</button>
                <button className="btn-primary" onClick={handleConfirmBooking} disabled={loading}>
                  {loading ? 'Confirming...' : `Confirm Booking`}
                </button>
              </div>
            </div>
            <OrderSidebar event={event} meta={meta} selectedSeats={selectedSeats} selectedSeatDetails={selectedSeatDetails} totalPrice={totalPrice} holdTimer={holdTimer} />
          </div>
        )}

        {/* ── STEP 3: Receipt ── */}
        {step === 3 && booking && (
          <TicketReceipt booking={booking} event={event} meta={meta} selectedSeatDetails={selectedSeatDetails} totalPrice={totalPrice} onNavigate={navigate} />
        )}
      </div>
    </div>
  );
}

// ── Order sidebar (reused in steps 1 & 2) ────────────────────────────────────
function OrderSidebar({ event, meta, selectedSeats, selectedSeatDetails, totalPrice, holdTimer }) {
  return (
    <div className="order-sidebar">
      <div className="order-sidebar-card">
        <img src={event.imageUrl || meta.img} alt={event.name} className="order-sidebar-img" />
        <div className="order-sidebar-info">
          <span className="event-category-badge" style={{ background: meta.color, fontSize: 10 }}>{event.category}</span>
          <h3>{event.name}</h3>
          <p><MapPin size={12} /> {event.venue}</p>
          <p><Calendar size={12} /> {new Date(event.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
          <p><Ticket size={12} /> {selectedSeats.length} ticket{selectedSeats.length > 1 ? 's' : ''}</p>
        </div>
      </div>
      <div className="order-sidebar-breakdown">
        {selectedSeatDetails.map((s) => (
          <div key={s.id} className="breakdown-row">
            <span>Seat {s.row}{s.number} ({s.section})</span>
            <span>${s.price.toFixed(2)}</span>
          </div>
        ))}
        <div className="breakdown-total">
          <span>Total</span>
          <strong>${totalPrice.toFixed(2)}</strong>
        </div>
      </div>
      {holdTimer > 0 && (
        <div className="hold-timer-sidebar">
          <Timer size={14} />
          <span>Expires in <strong>{Math.floor(holdTimer / 60)}:{String(holdTimer % 60).padStart(2, '0')}</strong></span>
        </div>
      )}
    </div>
  );
}

// ── Ticket receipt ────────────────────────────────────────────────────────────
function TicketReceipt({ booking, event, meta, selectedSeatDetails, totalPrice, onNavigate }) {
  return (
    <div className="success-panel">
      <div className="success-icon-wrap"><CheckCircle size={72} color="#22c55e" /></div>
      <h1>Booking Confirmed! 🎉</h1>
      <p className="success-sub">Your tickets are secured. See you at the show!</p>

      <div className="ticket-receipt">
        <div className="ticket-receipt-header" style={{ background: meta.color }}>
          <img src={event.imageUrl || meta.img} alt={event.name} className="ticket-receipt-img" />
          <div className="ticket-receipt-header-info">
            <span className="event-category-badge" style={{ background: 'rgba(255,255,255,0.25)' }}>{event.category}</span>
            <h2>{event.name}</h2>
            <p><MapPin size={13} /> {event.venue}</p>
            <p><Calendar size={13} /> {new Date(event.eventDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
            <p><Clock size={13} /> {new Date(event.eventDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>

        <div className="ticket-receipt-body">
          <div className="ticket-receipt-ref">
            <Ticket size={20} color={meta.color} />
            <div>
              <span className="receipt-label">Booking Reference</span>
              <strong className="receipt-ref">#{booking.id.slice(-8).toUpperCase()}</strong>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <span className="receipt-label">Booked On</span>
              <strong style={{ fontSize: 13 }}>{new Date(booking.createdAt).toLocaleDateString()}</strong>
            </div>
          </div>

          <div className="ticket-divider"><span>Your Tickets</span></div>

          <table className="booking-table">
            <thead><tr><th>Seat</th><th>Section</th><th>Price</th></tr></thead>
            <tbody>
              {selectedSeatDetails.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.row}{s.number}</strong></td>
                  <td>{s.section}</td>
                  <td>${s.price.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}><strong>Total Paid</strong></td>
                <td><strong style={{ color: meta.color }}>${totalPrice.toFixed(2)}</strong></td>
              </tr>
            </tfoot>
          </table>
          <p className="receipt-note">📧 A confirmation has been sent to your registered email address.</p>
        </div>
      </div>

      <div className="success-actions">
        <button className="btn-outline" onClick={() => onNavigate('/my-bookings')}>
          <Ticket size={15} /> View My Tickets
        </button>
        <button className="btn-primary" onClick={() => onNavigate('/events')}>
          Browse More Events
        </button>
      </div>
    </div>
  );
}
