import { mockGetEvents, mockGetEvent, mockGetSeats, mockCreateEvent, mockUpdateEvent, mockDeleteEvent } from './mockData';

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const getEvents     = async (params) => { await delay(); return { data: mockGetEvents(params) }; };
export const getEvent      = async (id)     => { await delay(); const e = mockGetEvent(id); if (!e) throw new Error('Not found'); return { data: e }; };
export const getEventSeats = async (id)     => { await delay(200); return { data: mockGetSeats(id) }; };
export const createEvent   = async (data)   => { await delay(400); return { data: mockCreateEvent(data) }; };
export const updateEvent   = async (id, data) => { await delay(400); return { data: mockUpdateEvent(id, data) }; };
export const deleteEvent   = async (id)     => { await delay(300); mockDeleteEvent(id); return { data: { id } }; };
