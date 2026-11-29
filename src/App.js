import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, GuestRoute, LandingRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import EventsPage from './pages/EventsPage';
import EventDetailPage from './pages/EventDetailPage';
import MyBookingsPage from './pages/MyBookingsPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import EventFormPage from './pages/EventFormPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Navbar />
        <main>
          <Routes>
            {/* Public — redirect logged-in users to /events */}
            <Route path="/" element={<LandingRoute><LandingPage /></LandingRoute>} />

            {/* Auth — redirect logged-in users to /events */}
            <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

            {/* Protected — redirect guests to /login, redirect admins to /admin */}
            <Route path="/events"        element={<ProtectedRoute userOnly><EventsPage /></ProtectedRoute>} />
            <Route path="/events/:id"    element={<ProtectedRoute userOnly><EventDetailPage /></ProtectedRoute>} />
            <Route path="/my-bookings"   element={<ProtectedRoute userOnly><MyBookingsPage /></ProtectedRoute>} />
            <Route path="/bookings/:id"  element={<ProtectedRoute userOnly><BookingConfirmationPage /></ProtectedRoute>} />
            <Route path="/profile"       element={<ProtectedRoute userOnly><ProfilePage /></ProtectedRoute>} />

            {/* Admin only */}
            <Route path="/admin"                 element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/events/new"      element={<ProtectedRoute adminOnly><EventFormPage /></ProtectedRoute>} />
            <Route path="/admin/events/:id/edit" element={<ProtectedRoute adminOnly><EventFormPage /></ProtectedRoute>} />

            {/* Legacy redirect */}
            <Route path="/home" element={<Navigate to="/" replace />} />

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
