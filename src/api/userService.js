import api from './axiosInstance';

export const login = (data) => api.post('/api/users/auth/login', data);
export const register = (data) => api.post('/api/users/auth/register', data);
export const getProfile = () => api.get('/api/users/me');
