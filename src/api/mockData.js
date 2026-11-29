// ── Seed events ───────────────────────────────────────────────────────────────
const SEED_EVENTS = [
  { id: 'evt-1', name: 'The Weeknd — After Hours Tour', venue: 'Madison Square Garden, New York', category: 'CONCERT', eventDate: '2025-09-20T20:00:00', description: 'Experience The Weeknd live as he performs his greatest hits from After Hours and Dawn FM.', totalSeats: 120, availableSeats: 42, minPrice: 89, imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80' },
  { id: 'evt-2', name: 'NBA Finals — Game 7', venue: 'Chase Center, San Francisco', category: 'SPORTS', eventDate: '2025-10-05T19:30:00', description: 'The ultimate showdown. Game 7 of the NBA Finals — winner takes all.', totalSeats: 200, availableSeats: 18, minPrice: 149, imageUrl: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80' },
  { id: 'evt-3', name: 'Hamilton — Broadway Revival', venue: 'Richard Rodgers Theatre, New York', category: 'THEATER', eventDate: '2025-10-12T19:00:00', description: 'The award-winning musical about Alexander Hamilton returns for a limited Broadway run.', totalSeats: 80, availableSeats: 0, minPrice: 129, imageUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&q=80' },
  { id: 'evt-4', name: 'Taylor Swift — Eras Tour', venue: 'SoFi Stadium, Los Angeles', category: 'CONCERT', eventDate: '2025-11-01T18:00:00', description: "A journey through every era of Taylor Swift's iconic discography.", totalSeats: 300, availableSeats: 95, minPrice: 99, imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=80' },
  { id: 'evt-5', name: 'Champions League Final', venue: 'Wembley Stadium, London', category: 'SPORTS', eventDate: '2025-11-15T20:45:00', description: "Europe's biggest club football match. Two giants battle for the ultimate prize.", totalSeats: 250, availableSeats: 67, minPrice: 199, imageUrl: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=80' },
  { id: 'evt-6', name: 'Phantom of the Opera', venue: "Her Majesty's Theatre, London", category: 'THEATER', eventDate: '2025-12-06T19:30:00', description: "Andrew Lloyd Webber's timeless masterpiece returns for a spectacular holiday season run.", totalSeats: 100, availableSeats: 33, minPrice: 75, imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800&q=80' },
];

// ── Event persistence ─────────────────────────────────────────────────────────
function getEvents() {
  try {
    const stored = localStorage.getItem('sf_events');
    if (stored) return JSON.parse(stored);
    localStorage.setItem('sf_events', JSON.stringify(SEED_EVENTS));
    return SEED_EVENTS;
  } catch { return SEED_EVENTS; }
}
function saveEvents(list) { localStorage.setItem('sf_events', JSON.stringify(list)); }

// ── Booking persistence ───────────────────────────────────────────────────────
function getBookings() {
  try { return JSON.parse(localStorage.getItem('sf_bookings') || '[]'); } catch { return []; }
}
function saveBookings(list) { localStorage.setItem('sf_bookings', JSON.stringify(list)); }

// ── Seat generation ───────────────────────────────────────────────────────────
const SEAT_SECTIONS = [
  { name: 'Floor',   rows: ['A', 'B'], cols: 8,  price: 149 },
  { name: 'Balcony', rows: ['C', 'D'], cols: 10, price: 89  },
  { name: 'Gallery', rows: ['E'],      cols: 12, price: 59  },
];

function buildBaseSeats(eventId) {
  const seats = [];
  SEAT_SECTIONS.forEach(({ name, rows, cols, price }) => {
    rows.forEach((row) => {
      for (let n = 1; n <= cols; n++) {
        const hash   = (eventId.charCodeAt(4) + row.charCodeAt(0) + n) % 7;
        const status = hash === 0 ? 'BOOKED' : 'AVAILABLE';
        seats.push({ id: `${eventId}-${name}-${row}${n}`, section: name, row, number: n, price, status });
      }
    });
  });
  return seats;
}

// ── Event CRUD ────────────────────────────────────────────────────────────────
export function mockGetEvents({ search = '', category = '' } = {}) {
  let list = getEvents();
  if (category && category !== 'ALL') list = list.filter((e) => e.category === category);
  if (search) {
    const q = search.toLowerCase();
    list = list.filter((e) => e.name.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q));
  }
  return list;
}

export function mockGetEvent(id) {
  return getEvents().find((e) => e.id === id) || null;
}

export function mockCreateEvent(data) {
  const events   = getEvents();
  const newEvent = {
    ...data,
    id:             `evt-${Date.now()}`,
    availableSeats: Number(data.totalSeats),
    totalSeats:     Number(data.totalSeats),
    minPrice:       Number(data.minPrice),
    createdAt:      new Date().toISOString(),
  };
  saveEvents([...events, newEvent]);
  return newEvent;
}

export function mockUpdateEvent(id, data) {
  const events  = getEvents();
  const updated = events.map((e) =>
    e.id === id
      ? { ...e, ...data, id, totalSeats: Number(data.totalSeats), minPrice: Number(data.minPrice) }
      : e
  );
  saveEvents(updated);
  return updated.find((e) => e.id === id);
}

export function mockDeleteEvent(id) {
  saveEvents(getEvents().filter((e) => e.id !== id));
}

// ── Seat queries ──────────────────────────────────────────────────────────────
export function mockGetSeats(eventId) {
  const base      = buildBaseSeats(eventId);
  const bookings  = getBookings().filter((b) => b.eventId === eventId && b.status === 'CONFIRMED');
  const bookedIds = new Set(bookings.flatMap((b) => b.seatIds));
  return base.map((s) => bookedIds.has(s.id) ? { ...s, status: 'BOOKED' } : s);
}

export function mockHoldSeats({ eventId, seatIds }) {
  const current  = mockGetSeats(eventId);
  const conflict = seatIds.filter((id) => {
    const seat = current.find((s) => s.id === id);
    return !seat || seat.status !== 'AVAILABLE';
  });
  if (conflict.length > 0) throw new Error('One or more selected seats are no longer available.');
  return { holdId: `hold-${Date.now()}`, eventId, seatIds, expiresIn: 300 };
}

export function mockCreateBooking({ eventId, seatIds, holdId, userId }) {
  const event       = mockGetEvent(eventId);
  const allSeats    = buildBaseSeats(eventId);
  const seats       = allSeats.filter((s) => seatIds.includes(s.id));
  const totalAmount = seats.reduce((sum, s) => sum + s.price, 0);
  const booking     = {
    id: `bk-${crypto.randomUUID()}`,
    userId, eventId, seatIds,
    eventName:     event?.name,
    venueName:     event?.venue,
    eventDate:     event?.eventDate,
    eventImage:    event?.imageUrl,
    eventCategory: event?.category,
    seats, totalAmount,
    status:    'CONFIRMED',
    holdId,
    createdAt: new Date().toISOString(),
  };
  saveBookings([...getBookings(), booking]);
  return booking;
}

export function mockGetMyBookings(userId) {
  return getBookings()
    .filter((b) => b.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function mockGetAllBookings() {
  return getBookings().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function mockCancelBooking(bookingId, userId) {
  const updated = getBookings().map((b) =>
    b.id === bookingId && b.userId === userId ? { ...b, status: 'CANCELLED' } : b
  );
  saveBookings(updated);
  return updated.find((b) => b.id === bookingId);
}

export function mockGetBooking(bookingId) {
  return getBookings().find((b) => b.id === bookingId) || null;
}

// ── Admin stats ───────────────────────────────────────────────────────────────
export function mockGetAdminStats() {
  const events   = getEvents();
  const bookings = getBookings();
  const users    = (() => { try { return JSON.parse(localStorage.getItem('sf_users') || '[]'); } catch { return []; } })();
  return {
    totalEvents:    events.length,
    totalBookings:  bookings.filter((b) => b.status === 'CONFIRMED').length,
    totalRevenue:   bookings.filter((b) => b.status === 'CONFIRMED').reduce((s, b) => s + (b.totalAmount || 0), 0),
    totalUsers:     users.filter((u) => u.role !== 'ADMIN').length,
    recentBookings: bookings.slice(0, 5),
  };
}
