import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const ADMIN_SEED = {
  id: 'admin-001',
  name: 'StageFront Admin',
  email: 'admin@stagefront.com',
  password: 'Admin@123',
  role: 'ADMIN',
  createdAt: '2024-01-01T00:00:00.000Z',
};

function getUsers() {
  try { return JSON.parse(localStorage.getItem('sf_users') || '[]'); } catch { return []; }
}
function saveUsers(u) { localStorage.setItem('sf_users', JSON.stringify(u)); }

function ensureAdminSeeded() {
  const users = getUsers();
  if (!users.find((u) => u.id === ADMIN_SEED.id)) saveUsers([ADMIN_SEED, ...users]);
}

function makeToken(payload) {
  const h = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const b = btoa(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 86400 * 7 }));
  return `${h}.${b}.local`;
}
function parseToken(token) {
  try { const [, b] = token.split('.'); return JSON.parse(atob(b)); } catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ensureAdminSeeded();
    const token = localStorage.getItem('sf_token');
    if (token) {
      const decoded = parseToken(token);
      if (decoded && decoded.exp * 1000 > Date.now()) setUser(decoded);
      else localStorage.removeItem('sf_token');
    }
    setLoading(false);
  }, []);

  // role can be 'USER' or 'ADMIN'
  const register = useCallback(async ({ name, email, password, role = 'USER' }) => {
    const users = getUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('EMAIL_EXISTS');
    }
    const newUser = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role,
      createdAt: new Date().toISOString(),
    };
    saveUsers([...users, newUser]);
    return { email: newUser.email, role: newUser.role };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    ensureAdminSeeded();
    const users   = getUsers();
    const byEmail = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!byEmail)                      throw new Error('EMAIL_NOT_FOUND');
    if (byEmail.password !== password) throw new Error('WRONG_PASSWORD');
    const token   = makeToken({ sub: byEmail.id, name: byEmail.name, email: byEmail.email, role: byEmail.role });
    localStorage.setItem('sf_token', token);
    const decoded = parseToken(token);
    setUser(decoded);
    return decoded;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sf_token');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
