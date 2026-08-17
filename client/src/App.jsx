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

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="py-20 text-center text-slate-500 font-medium">Checking session...</div>;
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

  React.useEffect(() => {
    API.get('/complaints').then(res => setComplaints(res.data)).catch(console.error);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Live City Infrastructure Map</h1>
        <p className="text-slate-500 text-sm mt-1">Real-time status markers across all municipal sectors</p>
      </div>
      <InteractiveMap complaints={complaints} height="650px" />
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
