import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CitizenDashboard from './pages/CitizenDashboard';
import CreateComplaintPage from './pages/CreateComplaintPage';
import CommitteeDashboard from './pages/CommitteeDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import ComplaintDetailPage from './pages/ComplaintDetailPage';
import NotificationsPage from './pages/NotificationsPage';
import NotFoundPage from './pages/NotFoundPage';
import InteractiveMap from './components/InteractiveMap';
import API from './services/api';

import { MapPin, Loader2, PlusCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-sky-700" />
        <p className="text-xs font-medium">Verifying municipal credentials...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function FullMapPage() {
  const [complaints, setComplaints] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    API.get('/complaints')
      .then(res => {
        setComplaints(res.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Link to="/" className="hover:text-slate-900 transition">CityFix</Link>
            <span>/</span>
            <span className="text-slate-800 font-medium">Infrastructure Map</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Live City Infrastructure Map</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Geospatial tracking of citizen reports, municipal dispatches, and resolved work orders
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 shadow-xs">
            {loading ? 'Loading pins...' : `${complaints.length} Total Issues on Map`}
          </span>
          <Link
            to="/report"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-sky-700 hover:bg-sky-800 text-white rounded-lg text-xs font-semibold shadow-xs transition"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Report Defect</span>
          </Link>
        </div>
      </div>

      {/* Map Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-2">
        <InteractiveMap complaints={complaints} height="680px" />
      </div>
    </div>
  );
}

import PostLoginLocationModal from './components/PostLoginLocationModal';

function AppContent() {
  const { showLocationModal, setShowLocationModal } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/map" element={<FullMapPage />} />
          <Route path="/complaint/:id" element={<ComplaintDetailPage />} />

          {/* Citizen Routes */}
          <Route
            path="/report"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <CreateComplaintPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen-dashboard"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <CitizenDashboard />
              </ProtectedRoute>
            }
          />

          {/* Committee Routes */}
          <Route
            path="/committee-dashboard"
            element={
              <ProtectedRoute allowedRoles={['committee']}>
                <CommitteeDashboard />
              </ProtectedRoute>
            }
          />

          {/* Worker Routes */}
          <Route
            path="/worker-dashboard"
            element={
              <ProtectedRoute allowedRoles={['worker']}>
                <WorkerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Notifications */}
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <PostLoginLocationModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
