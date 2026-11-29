import { mockHoldSeats, mockCreateBooking, mockGetMyBookings, mockCancelBooking, mockGetBooking } from './mockData';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

function currentUserId() {
  try {
    const token = localStorage.getItem('sf_token');
    const [, body] = token.split('.');
    return JSON.parse(atob(body)).sub;
  } catch { return null; }
}

export const holdSeats = async (data) => {
  await delay(300);
  return { data: mockHoldSeats(data) };
};

export const createBooking = async (data) => {
  await delay(600);
  return { data: mockCreateBooking({ ...data, userId: currentUserId() }) };
};

export const getMyBookings = async () => {
  await delay();
  return { data: mockGetMyBookings(currentUserId()) };
};

export const getBooking = async (id) => {
  await delay(200);
  const b = mockGetBooking(id);
  if (!b) throw new Error('Booking not found');
  return { data: b };
};

export const cancelBooking = async (id) => {
  await delay();
  return { data: mockCancelBooking(id, currentUserId()) };
};
