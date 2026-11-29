import { MapPin, Calendar, Clock, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const CATEGORY_META = {
  CONCERT: { color: '#7c3aed', img: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&q=80' },
  SPORTS:  { color: '#0ea5e9', img: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=600&q=80' },
  THEATER: { color: '#f59e0b', img: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&q=80' },
  DEFAULT: { color: '#6b7280', img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600&q=80' },
};

export default function EventCard({ event }) {
  const meta = CATEGORY_META[event.category] || CATEGORY_META.DEFAULT;
  const availabilityPct = Math.round((event.availableSeats / event.totalSeats) * 100);
  const isSoldOut = event.availableSeats === 0;

  return (
    <div className="event-card">
      <div className="event-card-img-wrap">
        <img src={event.imageUrl || meta.img} alt={event.name} className="event-card-img" />
        <div className="event-card-img-overlay" style={{ background: `${meta.color}99` }} />
        <span className="event-category-badge" style={{ background: meta.color }}>{event.category}</span>
        {isSoldOut && <span className="sold-out-badge">SOLD OUT</span>}
      </div>
      <div className="event-card-body">
        <h3>{event.name}</h3>
        <p className="event-venue"><MapPin size={14} /> {event.venue}</p>
        <p className="event-date">
          <Calendar size={14} />
          {new Date(event.eventDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
        </p>
        <p className="event-time">
          <Clock size={14} />
          {new Date(event.eventDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </p>
        <div className="seat-availability">
          <div className="seat-bar">
            <div
              className="seat-bar-fill"
              style={{
                width: `${availabilityPct}%`,
                background: availabilityPct < 20 ? '#ef4444' : availabilityPct < 50 ? '#f59e0b' : '#22c55e',
              }}
            />
          </div>
          <span><Users size={12} /> {event.availableSeats} / {event.totalSeats} seats left</span>
        </div>
        <div className="event-card-footer">
          <span className="event-price">From ${event.minPrice}</span>
          <Link
            to={`/events/${event.id}`}
            className={`btn-primary ${isSoldOut ? 'disabled' : ''}`}
          >
            {isSoldOut ? 'Sold Out' : 'Get Tickets'}
          </Link>
        </div>
      </div>
    </div>
  );
}
