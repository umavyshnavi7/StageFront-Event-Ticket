import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { createEvent, getEvent, updateEvent } from '../api/eventService';
import toast from 'react-hot-toast';
import { ArrowLeft, Image } from 'lucide-react';

const EMPTY = {
  name: '', venue: '', category: 'CONCERT', eventDate: '',
  description: '', totalSeats: '', minPrice: '', imageUrl: '',
};

const CATEGORY_IMAGES = {
  CONCERT: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80',
  SPORTS:  'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80',
  THEATER: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&q=80',
};

export default function EventFormPage() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const isEdit     = Boolean(id);
  const [form, setForm]     = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (isEdit) {
      getEvent(id).then(({ data }) =>
        setForm({ ...EMPTY, ...data, eventDate: data.eventDate?.slice(0, 16) })
      ).catch(() => toast.error('Event not found'));
    }
  }, [id, isEdit]);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (field === 'imageUrl') setImgError(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await updateEvent(id, form);
        toast.success('Event updated successfully');
      } else {
        await createEvent(form);
        toast.success('Event created successfully');
      }
      navigate('/admin');
    } catch {
      toast.error('Failed to save event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const previewImg = (!imgError && form.imageUrl) ? form.imageUrl : CATEGORY_IMAGES[form.category];

  return (
    <div className="page-container">
      <div className="form-page-header">
        <Link to="/admin" className="btn-ghost"><ArrowLeft size={16} /> Back to Dashboard</Link>
        <h1>{isEdit ? 'Edit Event' : 'Create New Event'}</h1>
        <p>{isEdit ? 'Update the event details below' : 'Fill in the details to publish a new event'}</p>
      </div>

      <div className="event-form-layout">
        {/* ── Form ── */}
        <form onSubmit={handleSubmit} className="event-form">
          <div className="form-section-title">Basic Information</div>

          <div className="form-row">
            <div className="form-group">
              <label>Event Name *</label>
              <input type="text" value={form.name} onChange={update('name')} placeholder="e.g. Taylor Swift Eras Tour" required />
            </div>
            <div className="form-group" style={{ maxWidth: 180 }}>
              <label>Category *</label>
              <select value={form.category} onChange={update('category')}>
                <option value="CONCERT">🎵 Concert</option>
                <option value="SPORTS">🏆 Sports</option>
                <option value="THEATER">🎭 Theater</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Venue *</label>
              <input type="text" value={form.venue} onChange={update('venue')} placeholder="Madison Square Garden, New York" required />
            </div>
            <div className="form-group" style={{ maxWidth: 220 }}>
              <label>Date & Time *</label>
              <input type="datetime-local" value={form.eventDate} onChange={update('eventDate')} required />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea value={form.description} onChange={update('description')} rows={3} placeholder="Describe the event..." />
          </div>

          <div className="form-section-title">Tickets & Pricing</div>

          <div className="form-row">
            <div className="form-group">
              <label>Total Seats *</label>
              <input type="number" value={form.totalSeats} onChange={update('totalSeats')} min={1} max={10000} placeholder="500" required />
            </div>
            <div className="form-group">
              <label>Ticket Price ($) *</label>
              <input type="number" value={form.minPrice} onChange={update('minPrice')} min={0} step="0.01" placeholder="99.00" required />
            </div>
          </div>

          <div className="form-section-title">Media</div>

          <div className="form-group">
            <label>Image URL <span className="label-optional">(optional — uses category default if blank)</span></label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={update('imageUrl')}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-outline" onClick={() => navigate('/admin')}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update Event' : 'Publish Event'}
            </button>
          </div>
        </form>

        {/* ── Preview ── */}
        <div className="event-form-preview">
          <div className="preview-label"><Image size={14} /> Preview</div>
          <div className="preview-card">
            <div className="preview-img-wrap">
              <img
                src={previewImg}
                alt="preview"
                className="preview-img"
                onError={() => setImgError(true)}
              />
              <div className="preview-img-overlay" />
              <span className="event-category-badge preview-badge" style={{
                background: form.category === 'CONCERT' ? '#7c3aed' : form.category === 'SPORTS' ? '#0ea5e9' : '#f59e0b'
              }}>
                {form.category}
              </span>
            </div>
            <div className="preview-body">
              <h3>{form.name || 'Event Name'}</h3>
              <p className="preview-venue">📍 {form.venue || 'Venue'}</p>
              <p className="preview-date">
                📅 {form.eventDate ? new Date(form.eventDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Date & Time'}
              </p>
              <div className="preview-footer">
                <span className="event-price">From ${form.minPrice || '0'}</span>
                <span className="preview-seats">{form.totalSeats || '0'} seats</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
