import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import EventCard from '../components/EventCard';
import SeatMap from '../components/SeatMap';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('sf_users', JSON.stringify([
    { id: 'u1', name: 'Jane Smith', email: 'jane@test.com', password: 'password123', role: 'USER' },
  ]));
});
afterEach(() => localStorage.clear());

const mockEvent = {
  id: 'evt-1', name: 'Rock Night', venue: 'Madison Square Garden',
  category: 'CONCERT', eventDate: '2025-09-15T20:00:00',
  totalSeats: 100, availableSeats: 45, minPrice: 49.99,
};
const mockSeats = [
  { id: 's1', section: 'Floor',   row: 'A', number: 1, price: 99, status: 'AVAILABLE' },
  { id: 's2', section: 'Floor',   row: 'A', number: 2, price: 99, status: 'BOOKED'    },
  { id: 's3', section: 'Balcony', row: 'B', number: 1, price: 49, status: 'AVAILABLE' },
];

const Wrapper = ({ children, state }) => (
  <AuthProvider>
    <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
      {children}
    </MemoryRouter>
  </AuthProvider>
);

// ── EventCard ──────────────────────────────────────────────────────────────────
describe('EventCard', () => {
  it('renders event name and venue', () => {
    render(<Wrapper><EventCard event={mockEvent} /></Wrapper>);
    expect(screen.getByText('Rock Night')).toBeInTheDocument();
    expect(screen.getByText(/Madison Square Garden/)).toBeInTheDocument();
  });
  it('shows seat availability', () => {
    render(<Wrapper><EventCard event={mockEvent} /></Wrapper>);
    expect(screen.getByText(/45 \/ 100 seats left/)).toBeInTheDocument();
  });
  it('shows SOLD OUT badge when no seats available', () => {
    render(<Wrapper><EventCard event={{ ...mockEvent, availableSeats: 0 }} /></Wrapper>);
    expect(screen.getByText('SOLD OUT')).toBeInTheDocument();
  });
  it('shows category badge', () => {
    render(<Wrapper><EventCard event={mockEvent} /></Wrapper>);
    expect(screen.getByText('CONCERT')).toBeInTheDocument();
  });
});

// ── SeatMap ────────────────────────────────────────────────────────────────────
describe('SeatMap', () => {
  it('renders all seats', () => {
    render(<SeatMap seats={mockSeats} selectedSeats={[]} onToggle={() => {}} />);
    expect(screen.getByText('A1')).toBeInTheDocument();
    expect(screen.getByText('A2')).toBeInTheDocument();
    expect(screen.getByText('B1')).toBeInTheDocument();
  });
  it('renders section labels', () => {
    render(<SeatMap seats={mockSeats} selectedSeats={[]} onToggle={() => {}} />);
    expect(screen.getByText('Floor')).toBeInTheDocument();
    expect(screen.getByText('Balcony')).toBeInTheDocument();
  });
  it('calls onToggle when available seat clicked', () => {
    const onToggle = jest.fn();
    render(<SeatMap seats={mockSeats} selectedSeats={[]} onToggle={onToggle} />);
    fireEvent.click(screen.getByText('A1'));
    expect(onToggle).toHaveBeenCalledWith('s1');
  });
  it('does not call onToggle for booked seat', () => {
    const onToggle = jest.fn();
    render(<SeatMap seats={mockSeats} selectedSeats={[]} onToggle={onToggle} />);
    fireEvent.click(screen.getByText('A2'));
    expect(onToggle).not.toHaveBeenCalled();
  });
  it('highlights selected seats', () => {
    render(<SeatMap seats={mockSeats} selectedSeats={['s1']} onToggle={() => {}} />);
    expect(screen.getByText('A1')).toHaveClass('selected');
  });
});

// ── LoginPage ──────────────────────────────────────────────────────────────────
describe('LoginPage', () => {
  it('renders User and Admin role tabs', () => {
    render(<Wrapper><LoginPage /></Wrapper>);
    expect(screen.getByRole('button', { name: /user/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /admin/i })).toBeInTheDocument();
  });

  it('shows user credentials info by default', () => {
    render(<Wrapper><LoginPage /></Wrapper>);
    expect(screen.getByText(/User Account/i)).toBeInTheDocument();
  });

  it('shows admin credentials when Admin tab clicked', () => {
    render(<Wrapper><LoginPage /></Wrapper>);
    fireEvent.click(screen.getByRole('button', { name: /admin/i }));
    expect(screen.getByText(/Admin Credentials/i)).toBeInTheDocument();
    expect(screen.getByText('admin@stagefront.com')).toBeInTheDocument();
  });

  it('pre-fills admin credentials when Admin tab clicked', () => {
    render(<Wrapper><LoginPage /></Wrapper>);
    fireEvent.click(screen.getByRole('button', { name: /admin/i }));
    expect(screen.getByPlaceholderText('you@example.com').value).toBe('admin@stagefront.com');
  });

  it('shows error when email is not registered', async () => {
    render(<Wrapper><LoginPage /></Wrapper>);
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'unknown@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'anypassword' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() =>
      expect(screen.getByText(/No account found with this email/i)).toBeInTheDocument()
    );
  });

  it('shows error when password is wrong', async () => {
    render(<Wrapper><LoginPage /></Wrapper>);
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'jane@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() =>
      expect(screen.getByText(/Incorrect password/i)).toBeInTheDocument()
    );
  });

  it('shows success banner when arriving from registration', () => {
    render(<Wrapper state={{ email: 'new@test.com', registered: true }}><LoginPage /></Wrapper>);
    expect(screen.getByText(/Account created!/i)).toBeInTheDocument();
  });

  it('has link to register page', () => {
    render(<Wrapper><LoginPage /></Wrapper>);
    expect(screen.getAllByText(/sign up/i).length).toBeGreaterThan(0);
  });
});

// ── RegisterPage ───────────────────────────────────────────────────────────────
describe('RegisterPage', () => {
  it('renders User and Admin role tabs', () => {
    render(<Wrapper><RegisterPage /></Wrapper>);
    expect(screen.getByRole('button', { name: /register as user/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register as admin/i })).toBeInTheDocument();
  });

  it('shows user permissions by default', () => {
    render(<Wrapper><RegisterPage /></Wrapper>);
    expect(screen.getByText(/Browse all events/i)).toBeInTheDocument();
  });

  it('shows admin permissions when Admin tab clicked', () => {
    render(<Wrapper><RegisterPage /></Wrapper>);
    fireEvent.click(screen.getByRole('button', { name: /register as admin/i }));
    expect(screen.getByText(/Create, edit and delete events/i)).toBeInTheDocument();
  });

  it('shows error when passwords do not match', async () => {
    render(<Wrapper><RegisterPage /></Wrapper>);
    fireEvent.change(screen.getByPlaceholderText('Jane Smith'),       { target: { value: 'New User' } });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'),  { target: { value: 'new@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('Min 8 characters'), { target: { value: 'pass1234' } });
    fireEvent.change(screen.getByPlaceholderText('Repeat password'),  { target: { value: 'different' } });
    fireEvent.click(screen.getByRole('button', { name: /create user account/i }));
    await waitFor(() =>
      expect(screen.getAllByText(/Passwords do not match/i).length).toBeGreaterThan(0)
    );
  });

  it('shows error when email already exists', async () => {
    render(<Wrapper><RegisterPage /></Wrapper>);
    fireEvent.change(screen.getByPlaceholderText('Jane Smith'),       { target: { value: 'Jane' } });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'),  { target: { value: 'jane@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('Min 8 characters'), { target: { value: 'password123' } });
    fireEvent.change(screen.getByPlaceholderText('Repeat password'),  { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /create user account/i }));
    await waitFor(() =>
      expect(screen.getByText(/already exists/i)).toBeInTheDocument()
    );
  });

  it('has link to login page', () => {
    render(<Wrapper><RegisterPage /></Wrapper>);
    expect(screen.getByText(/sign in/i)).toBeInTheDocument();
  });
});
