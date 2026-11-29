import { Link } from 'react-router-dom';
import { Ticket, Zap, Shield, Clock } from 'lucide-react';

const FEATURES = [
  { icon: <Zap size={28} />, title: 'Flash Sales', desc: 'Real-time seat holds prevent overbooking during high-demand drops.' },
  { icon: <Shield size={28} />, title: 'Secure Booking', desc: 'JWT-authenticated accounts keep your tickets and data safe.' },
  { icon: <Clock size={28} />, title: '5-Min Hold', desc: 'Seats are reserved for you while you complete checkout.' },
];

const SHOWCASE = [
  { label: 'CONCERT', title: 'Live Music', img: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&q=80', color: '#7c3aed' },
  { label: 'SPORTS',  title: 'Sports Events', img: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=600&q=80', color: '#0ea5e9' },
  { label: 'THEATER', title: 'Theater & Arts', img: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&q=80', color: '#f59e0b' },
];

export default function LandingPage() {
  return (
    <div className="landing">

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-overlay" />
        <img
          src="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1600&q=80"
          alt="Concert crowd"
          className="hero-bg"
        />
        <div className="hero-content">
          <div className="hero-badge"><Ticket size={16} /> StageFront Events</div>
          <h1>Your Front Row<br />Starts Here</h1>
          <p>Book tickets for the world's biggest concerts, sports events, and theater shows — instantly and securely.</p>
          <div className="hero-actions">
            <Link to="/register" className="btn-hero-primary">Get Started Free</Link>
            <Link to="/login" className="btn-hero-outline">Sign In</Link>
          </div>
          <p className="hero-note">🔒 Sign in or create an account to browse and book events</p>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="features-section">
        <h2>Why StageFront?</h2>
        <div className="features-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Category Showcase ── */}
      <section className="showcase-section">
        <h2>Explore by Category</h2>
        <div className="showcase-grid">
          {SHOWCASE.map((s) => (
            <div key={s.label} className="showcase-card">
              <img src={s.img} alt={s.title} className="showcase-img" />
              <div className="showcase-overlay" style={{ background: `${s.color}cc` }}>
                <span className="showcase-label">{s.label}</span>
                <h3>{s.title}</h3>
                <Link to="/login" className="btn-showcase">Book Now →</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="cta-box">
          <Ticket size={48} color="#7c3aed" />
          <h2>Ready to grab your seats?</h2>
          <p>Create a free account and start booking in under 60 seconds.</p>
          <div className="hero-actions">
            <Link to="/register" className="btn-hero-primary">Create Free Account</Link>
            <Link to="/login" className="btn-hero-outline">I have an account</Link>
          </div>
        </div>
      </section>

    </div>
  );
}
