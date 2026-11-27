import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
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
import LocationSearchInput from './components/LocationSearchInput';
import { calculateDistanceKm, getCurrentDeviceLocation } from './services/locationService';
import API from './services/api';

import {
  Loader2,
  PlusCircle,
  Clock,
  MapPin,
  Crosshair,
  X,
  Layers
} from 'lucide-react';
import PostLoginLocationModal from './components/PostLoginLocationModal';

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
  const { userLocation } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active filter mode: 'all' | 'recent' | 'my-area'
  const [filterMode, setFilterMode] = useState('all');

  // Selected area state for "Reports in My Area"
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [userArea, setUserArea] = useState(() => {
    return userLocation && userLocation.lat && userLocation.lng
      ? { lat: userLocation.lat, lng: userLocation.lng, name: userLocation.address?.split(',')[0] || 'My Area' }
      : null;
  });
  const [detectingGps, setDetectingGps] = useState(false);

  // Map viewport control (center & zoom)
  const [mapCenter, setMapCenter] = useState([28.6139, 77.2090]);
  const [mapZoom, setMapZoom] = useState(12);

  useEffect(() => {
    API.get('/complaints')
      .then((res) => {
        setComplaints(res.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Sync default user area if userLocation loads later
  useEffect(() => {
    if (userLocation && userLocation.lat && userLocation.lng && !userArea) {
      setUserArea({
        lat: userLocation.lat,
        lng: userLocation.lng,
        name: userLocation.address ? userLocation.address.split(',')[0] : 'My Area'
      });
    }
  }, [userLocation]);

  // Click handler: Show most recent reports and center on latest report
  const handleShowRecent = () => {
    setFilterMode('recent');
    const sorted = [...complaints].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (sorted.length > 0 && sorted[0].latitude && sorted[0].longitude) {
      setMapCenter([Number(sorted[0].latitude), Number(sorted[0].longitude)]);
      setMapZoom(15);
    }
  };

  // Click handler: Reports in My Area
  const handleMyAreaClick = () => {
    if (userArea) {
      setFilterMode('my-area');
      setMapCenter([Number(userArea.lat), Number(userArea.lng)]);
      setMapZoom(14);
    } else {
      setAreaModalOpen(true);
    }
  };

  // Handle GPS location selection
  const handleGpsArea = async () => {
    setDetectingGps(true);
    try {
      const loc = await getCurrentDeviceLocation();
      const newArea = {
        lat: loc.lat,
        lng: loc.lng,
        name: loc.address ? loc.address.split(',')[0] : 'My GPS Area'
      };
      setUserArea(newArea);
      setFilterMode('my-area');
      setMapCenter([loc.lat, loc.lng]);
      setMapZoom(14);
      setAreaModalOpen(false);
    } catch (err) {
      alert(err.message || 'Could not detect device location.');
    } finally {
      setDetectingGps(false);
    }
  };

  // Handle typed location search selection
  const handleSearchAreaSelect = (lat, lng, addressName) => {
    const newArea = {
      lat,
      lng,
      name: addressName ? addressName.split(',')[0] : 'Selected Area'
    };
    setUserArea(newArea);
    setFilterMode('my-area');
    setMapCenter([lat, lng]);
    setMapZoom(14);
    setAreaModalOpen(false);
  };

  // Filter complaints list based on active mode
  const displayedComplaints = useMemo(() => {
    if (filterMode === 'recent') {
      return [...complaints]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);
    }

    if (filterMode === 'my-area' && userArea) {
      return complaints.filter((c) => {
        if (!c.latitude || !c.longitude) return false;
        const dist = calculateDistanceKm(userArea.lat, userArea.lng, Number(c.latitude), Number(c.longitude));
        return dist <= 10;
      });
    }

    return complaints;
  }, [complaints, filterMode, userArea]);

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
            {loading ? 'Loading pins...' : `${displayedComplaints.length} Issues Shown`}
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

      {/* Map Control Bar (All City, Most Recent, In My Area) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* All City Issues */}
          <button
            onClick={() => setFilterMode('all')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterMode === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All City Issues ({complaints.length})</span>
          </button>

          {/* Most Recent Issues */}
          <button
            onClick={handleShowRecent}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterMode === 'recent'
                ? 'bg-sky-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Most Recent Issues</span>
          </button>

          {/* Reports in My Area */}
          <button
            onClick={handleMyAreaClick}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterMode === 'my-area'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Reports in My Area</span>
          </button>
        </div>

        {/* Change Area Action */}
        {filterMode === 'my-area' && userArea && (
          <button
            onClick={() => setAreaModalOpen(true)}
            className="text-xs text-emerald-700 hover:text-emerald-900 hover:underline font-semibold flex items-center gap-1"
          >
            <span>Change Area ({userArea.name})</span>
          </button>
        )}
      </div>

      {/* Active Filter Notification Banners */}
      {filterMode === 'recent' && (
        <div className="flex items-center justify-between p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-900">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-700 flex-shrink-0" />
            <span>
              Showing the latest {displayedComplaints.length} reported issues. Map centered on newest report.
            </span>
          </div>
          <button
            onClick={() => setFilterMode('all')}
            className="text-xs font-semibold text-sky-700 hover:text-sky-900 underline ml-2"
          >
            Show All
          </button>
        </div>
      )}

      {filterMode === 'my-area' && userArea && (
        <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            <span>
              Showing {displayedComplaints.length} report(s) within 10 km of <strong>{userArea.name}</strong>.
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAreaModalOpen(true)}
              className="text-xs font-medium text-emerald-800 hover:underline"
            >
              Change Area
            </button>
            <button
              onClick={() => setFilterMode('all')}
              className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline"
            >
              Show All
            </button>
          </div>
        </div>
      )}

      {/* Interactive Map Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-2">
        <InteractiveMap
          complaints={displayedComplaints}
          center={mapCenter}
          zoom={mapZoom}
          height="680px"
        />
      </div>

      {/* Area Selection Modal */}
      {areaModalOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-xl p-6 border border-slate-200 shadow-xl space-y-4 relative">
            <button
              onClick={() => setAreaModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-700 rounded-md transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Reports in Your Area</h3>
              <p className="text-xs text-slate-500">
                Type any neighborhood, city, or landmark, or use your GPS to see nearby reports.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {/* Option A: Use Device GPS */}
              <button
                type="button"
                onClick={handleGpsArea}
                disabled={detectingGps}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg shadow-xs transition flex items-center justify-center gap-2"
              >
                {detectingGps ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Detecting GPS Location...</span>
                  </>
                ) : (
                  <>
                    <Crosshair className="w-4 h-4" />
                    <span>Use My Current Device Location</span>
                  </>
                )}
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-3 text-[11px] font-medium text-slate-400 uppercase">
                  Or search any area
                </span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              {/* Option B: Search Area / City with Autocomplete */}
              <LocationSearchInput
                onSelectLocation={handleSearchAreaSelect}
                placeholder="Type area (e.g. Connaught Place, Bandra, Downtown...)"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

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
