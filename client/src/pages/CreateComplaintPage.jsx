import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import InteractiveMap from '../components/InteractiveMap';
import CategoryIcon, { CATEGORY_COLORS } from '../components/CategoryIcon';
import { getCurrentDeviceLocation, reverseGeocode } from '../services/locationService';
import {
  Upload,
  MapPin,
  Crosshair,
  AlertTriangle,
  ThumbsUp,
  Plus,
  CheckCircle,
  FileText,
  Camera,
  Loader2,
  Sparkles,
  ShieldAlert,
  Info,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function CreateComplaintPage() {
  const navigate = useNavigate();
  const { userLocation } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Potholes');
  const [severity, setSeverity] = useState('Critical');
  const [address, setAddress] = useState(() => userLocation?.address || '');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Smart Photo Analysis State
  const [analyzingAi, setAnalyzingAi] = useState(false);
  const [aiData, setAiData] = useState(null);

  // GPS Coordinates
  const [latitude, setLatitude] = useState(() => userLocation?.lat || 28.6139);
  const [longitude, setLongitude] = useState(() => userLocation?.lng || 77.2090);
  const [zoom, setZoom] = useState(() => (userLocation ? 16 : 14));

  React.useEffect(() => {
    if (userLocation && userLocation.lat && userLocation.lng && !address) {
      setLatitude(userLocation.lat);
      setLongitude(userLocation.lng);
      setAddress(userLocation.address || '');
      setZoom(16);
    }
  }, [userLocation]);

  const [detectingGps, setDetectingGps] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Duplicate Modal State
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [duplicateComplaint, setDuplicateComplaint] = useState(null);

  const categories = [
    'Potholes',
    'Broken roads',
    'Non-working street lights',
    'Garbage dumps',
    'Water leakage',
    'Open manholes',
    'Broken traffic signals',
    'Park damage',
    'Other'
  ];

  const severities = ['Minor', 'Moderate', 'Critical'];

  // Handle Photo Upload & Run Smart Photo Auto-Fill
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));

    setAnalyzingAi(true);
    setAiData(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await API.post('/complaints/analyze-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data) {
        setAiData(res.data);
        if (res.data.category) setCategory(res.data.category);
        if (res.data.severity) setSeverity(res.data.severity);
        if (res.data.title) setTitle(res.data.title);
        if (res.data.description) setDescription(res.data.description);
      }
    } catch (err) {
      console.warn('Photo auto-fill fallback:', err);
    } finally {
      setAnalyzingAi(false);
    }
  };

  const handleDetectLocation = async () => {
    setDetectingGps(true);
    setError('');
    try {
      const { lat, lng, address: fetchedAddr } = await getCurrentDeviceLocation();
      setLatitude(lat);
      setLongitude(lng);
      setZoom(16);
      setAddress(fetchedAddr);
    } catch (err) {
      setError(err.message || 'Could not fetch location. Please pick location on the map manually.');
    } finally {
      setDetectingGps(false);
    }
  };

  const handleMapSelect = async (lat, lng, customAddress) => {
    setLatitude(lat);
    setLongitude(lng);
    setZoom(16);
    if (customAddress) {
      setAddress(customAddress);
    } else {
      setAddress('Fetching location address...');
      const addr = await reverseGeocode(lat, lng);
      setAddress(addr);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title || !description || !category) {
      setError('Please fill in title, description, and category.');
      return;
    }

    setSubmitting(true);

    try {
      // 1. Check for Duplicate nearby complaints first (30m radius)
      const dupRes = await API.post('/complaints/check-duplicate', {
        latitude,
        longitude
      });

      if (dupRes.data.hasDuplicate) {
        setDuplicateComplaint(dupRes.data.complaint);
        setDuplicateModalOpen(true);
        setSubmitting(false);
        return;
      }

      // 2. Submit new complaint
      await proceedSubmitComplaint();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint.');
      setSubmitting(false);
    }
  };

  const proceedSubmitComplaint = async () => {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('severity', severity);
    formData.append('latitude', latitude);
    formData.append('longitude', longitude);
    formData.append('address', address || `Lat ${latitude.toFixed(4)}, Lng ${longitude.toFixed(4)}`);

    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      await API.post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate('/citizen-dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSupportDuplicate = async () => {
    if (!duplicateComplaint) return;
    try {
      await API.put(`/complaints/${duplicateComplaint._id}/support`);
      setDuplicateModalOpen(false);
      navigate('/citizen-dashboard');
    } catch (err) {
      setError('Failed to support duplicate report.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Report a Civic Issue</h1>
        <p className="text-slate-500 text-xs sm:text-sm mt-1">
          Submit photo evidence and specify the defect location. Local municipal authorities will be notified immediately.
        </p>
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-medium flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-600 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Smart Analysis Status Banner */}
      {analyzingAi && (
        <div className="p-3 bg-sky-50 border border-sky-200 text-sky-900 rounded-lg text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 text-sky-600 animate-spin" />
            <span>Analyzing photo to suggest category & description...</span>
          </div>
        </div>
      )}

      {/* Auto-filled notification */}
      {aiData && !analyzingAi && (
        <div className="p-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-sky-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-slate-900">Auto-fill suggestions applied</p>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Detected: <strong>{aiData.category}</strong> with <strong>{aiData.severity}</strong> severity. Feel free to edit any field before submitting.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAiData(null)}
            className="text-slate-400 hover:text-slate-600 p-1"
            aria-label="Dismiss suggestion note"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Form Column */}
        <div className="space-y-5 bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs">
          
          {/* Photo Upload Zone */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              1. Photo Evidence
            </label>
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:border-slate-400 transition cursor-pointer bg-slate-50 relative group">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {imagePreview ? (
                <div className="relative">
                  <img src={imagePreview} alt="Preview" className="w-full h-40 object-cover rounded-lg" />
                  <p className="text-xs text-sky-700 font-medium mt-2">Click to replace photo</p>
                </div>
              ) : (
                <div className="py-4 space-y-2">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center mx-auto shadow-2xs">
                    <Camera className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-800">Upload or take a photo of the defect</p>
                  <p className="text-[11px] text-slate-400">JPG, PNG, WebP supported</p>
                </div>
              )}
            </div>
          </div>

          {/* Severity Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              2. Severity Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {severities.map((sev) => {
                const isSelected = severity === sev;
                let activeStyles = 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50';
                if (isSelected) {
                  if (sev === 'Critical') activeStyles = 'bg-red-50 text-red-800 border-red-300 font-semibold shadow-2xs';
                  else if (sev === 'Moderate') activeStyles = 'bg-amber-50 text-amber-800 border-amber-300 font-semibold shadow-2xs';
                  else activeStyles = 'bg-blue-50 text-blue-800 border-blue-300 font-semibold shadow-2xs';
                }
                return (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverity(sev)}
                    className={`py-2 px-3 rounded-lg border text-xs transition flex items-center justify-center gap-1.5 ${activeStyles}`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{sev}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Selector Grid */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              3. Issue Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => {
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`p-2.5 rounded-lg border text-xs transition flex flex-col items-center justify-center gap-1.5 text-center ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white font-semibold shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <CategoryIcon category={cat} className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-600'}`} />
                    <span className="text-[11px] leading-tight line-clamp-1">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              4. Issue Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Broken pavement near main market"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none transition"
            />
          </div>

          {/* Description Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              5. Description & Landmarks
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide context on severity, exact landmark, and any immediate safety hazards..."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none transition"
            />
          </div>
        </div>

        {/* Right Location & Map Column */}
        <div className="space-y-5 bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  6. Location & GPS Coordinates
                </label>
                <p className="text-[11px] text-slate-500">Tap map or use GPS to adjust pin</p>
              </div>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={detectingGps}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-medium transition flex items-center gap-1.5"
              >
                {detectingGps ? (
                  <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin" />
                ) : (
                  <Crosshair className="w-3.5 h-3.5 text-sky-600" />
                )}
                <span>{detectingGps ? 'Locating...' : 'Use Current GPS'}</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Street Address or Landmark</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Opposite Central Park, 4th Avenue"
                className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none transition"
              />
            </div>

            {/* Interactive map picker */}
            <div className="relative rounded-lg overflow-hidden border border-slate-200 shadow-2xs">
              <InteractiveMap
                center={[latitude, longitude]}
                zoom={zoom}
                interactiveSelection={true}
                selectedLocation={{ lat: latitude, lng: longitude }}
                onLocationSelect={handleMapSelect}
                height="280px"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <button
              type="submit"
              disabled={submitting || analyzingAi}
              className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs uppercase tracking-wider rounded-lg shadow-xs transition flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Checking duplicates & submitting...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Submit Public Report</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Duplicate Alert Modal */}
      {duplicateModalOpen && (
        <div className="fixed inset-0 z-[1000] overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-xs flex items-center justify-center">
          <div className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-slate-900">Nearby Issue Detected</h3>
              <p className="text-xs text-slate-500">
                A similar report already exists within 30 meters of this location:
              </p>
            </div>

            {duplicateComplaint && (
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                    {duplicateComplaint.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    👍 {duplicateComplaint.reportCount} supported
                  </span>
                </div>
                <h4 className="font-semibold text-slate-900 text-xs">{duplicateComplaint.title}</h4>
                <p className="text-xs text-slate-500 line-clamp-2">{duplicateComplaint.description}</p>
              </div>
            )}

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleSupportDuplicate}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg transition shadow-xs flex items-center justify-center gap-1.5"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Support Existing Report (+1)</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  setDuplicateModalOpen(false);
                  setSubmitting(true);
                  await proceedSubmitComplaint();
                }}
                className="w-full py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium text-xs rounded-lg transition"
              >
                Submit as Separate Issue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
