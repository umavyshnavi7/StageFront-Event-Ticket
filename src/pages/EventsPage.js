import { useState, useEffect } from 'react';
import { getEvents } from '../api/eventService';
import EventCard from '../components/EventCard';
import { Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ['ALL', 'CONCERT', 'SPORTS', 'THEATER'];

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (category !== 'ALL') params.category = category;
    setLoading(true);
    getEvents(params)
      .then(({ data }) => setEvents(data.content || data))
      .catch(() => toast.error('Failed to load events'))
      .finally(() => setLoading(false));
  }, [search, category]);

  return (
    <div className="page-container">
      <div className="events-hero">
        <h1>Upcoming Events</h1>
        <p>Concerts, sports, theater — book your seats before they're gone</p>
      </div>
      <div className="events-filters">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search events, venues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="category-filters">
          <SlidersHorizontal size={18} />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`filter-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <div className="events-grid skeleton-grid">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card" />)}
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <p>No events found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      )}
    </div>
  );
}
