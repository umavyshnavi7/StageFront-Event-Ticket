import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getBooking } from '../api/bookingService';
import toast from 'react-hot-toast';
import { CheckCircle, Ticket, MapPin, Calendar } from 'lucide-react';

export default function BookingConfirmationPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    getBooking(id)
      .then(({ data }) => setBooking(data))
      .catch(() => toast.error('Booking not found'));
  }, [id]);

  if (!booking) return <div className="loading-spinner" />;

  return (
    <div className="page-container confirmation-page">
      <div className="confirmation-card">
        <CheckCircle size={64} color="#22c55e" />
        <h1>Booking Confirmed!</h1>
        <p className="booking-ref-large">Booking #{booking.id?.slice(-8).toUpperCase()}</p>
        <div className="confirmation-details">
          <p><Ticket size={16} /> <strong>{booking.eventName}</strong></p>
          <p><MapPin size={16} /> {booking.venueName}</p>
          <p><Calendar size={16} /> {new Date(booking.eventDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        <table className="booking-table">
          <thead><tr><th>Seat</th><th>Section</th><th>Price</th></tr></thead>
          <tbody>
            {booking.seats?.map((s) => (
              <tr key={s.id}>
                <td>{s.row}{s.number}</td>
                <td>{s.section}</td>
                <td>${s.price?.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={2}><strong>Total</strong></td><td><strong>${booking.totalAmount?.toFixed(2)}</strong></td></tr>
          </tfoot>
        </table>
        <p className="confirmation-note">A confirmation email has been sent to your registered email address.</p>
      </div>
    </div>
  );
}
