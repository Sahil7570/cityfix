import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import InteractiveMap from '../components/InteractiveMap';
import CategoryIcon from '../components/CategoryIcon';
import { getCurrentDeviceLocation, reverseGeocode } from '../services/locationService';
import {
  Upload,
  MapPin,
  Crosshair,
  AlertTriangle,
  ThumbsUp,
  PlusCircle,
  CheckCircle,
  FileText,
  Camera,
  Loader2,
  Sparkles,
  Zap,
  ShieldAlert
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

  // AI Analysis States
  const [analyzingAi, setAnalyzingAi] = useState(false);
  const [aiData, setAiData] = useState(null);

  // GPS coordinates default from detected userLocation or default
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

  // Handle Photo Upload & Run AI Vision Analysis
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));

    // Run AI Vision Analysis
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
      console.warn('AI Vision analysis fallback:', err);
    } finally {
      setAnalyzingAi(false);
    }
  };

  // Geolocation API with reverse geocoding & map centering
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
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>AI Vision Auto-Assist Enabled</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Report a Civic Infrastructure Issue</h1>
        <p className="text-slate-500 text-sm mt-1">
          Upload photo evidence—AI will automatically detect the defect, severity, and draft details. You retain full freedom to edit any field manually!
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm font-semibold flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* AI Analyzing Banner */}
      {analyzingAi && (
        <div className="p-4 bg-emerald-500 text-slate-950 rounded-3xl font-black text-xs uppercase tracking-wider flex items-center justify-between shadow-lg shadow-emerald-500/20 animate-pulse">
          <div className="flex items-center gap-2.5">
            <Zap className="w-5 h-5 text-slate-950 fill-slate-950" />
            <span>🤖 AI Vision Analyzing Photo & Auto-Classifying Defect...</span>
          </div>
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      )}

      {/* AI Detection Result Badge */}
      {aiData && !analyzingAi && (
        <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-950 text-white rounded-3xl border border-white/10 shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400">AI Vision Match Identified ({aiData.confidence})</span>
            </div>
            <p className="text-xs text-slate-300 font-semibold">
              Auto-filled: <strong className="text-white">{aiData.category}</strong> • Severity: <strong className="text-amber-300">{aiData.severity}</strong>. You can manually adjust any field below!
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/30">
            Auto-Filled
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Form Column */}
        <div className="space-y-6 bg-white p-7 rounded-3xl border border-slate-200/80 shadow-md">
          
          {/* Photo Upload Zone */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
              1. Upload Photo Evidence
            </label>
            <div className="border-2 border-dashed border-slate-200/80 rounded-2xl p-5 text-center hover:border-emerald-500 transition cursor-pointer bg-slate-50 relative group">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {imagePreview ? (
                <div className="relative">
                  <img src={imagePreview} alt="Preview" className="w-full h-44 object-cover rounded-xl shadow-md" />
                  <p className="text-xs text-emerald-600 font-extrabold mt-2 group-hover:underline">
                    Click to change photo
                  </p>
                </div>
              ) : (
                <div className="py-5 space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                    <Camera className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <p className="text-sm font-extrabold text-slate-800">Click to upload photo or take picture</p>
                  <p className="text-xs text-slate-400 font-medium">AI Vision will auto-fill category & description</p>
                </div>
              )}
            </div>
          </div>

          {/* Severity Selector Pills */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
              2. Damage Severity (Manual / AI)
            </label>
            <div className="grid grid-cols-3 gap-2.5 p-1 bg-slate-100/80 rounded-2xl border border-slate-200/60">
              {severities.map((sev) => {
                const isSelected = severity === sev;
                let colorClasses = 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100';
                if (isSelected) {
                  if (sev === 'Critical') colorClasses = 'bg-rose-600 text-white shadow-md shadow-rose-600/25';
                  else if (sev === 'Moderate') colorClasses = 'bg-amber-600 text-white shadow-md shadow-amber-600/25';
                  else colorClasses = 'bg-blue-600 text-white shadow-md shadow-blue-600/25';
                }
                return (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverity(sev)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all duration-200 flex items-center justify-center gap-1.5 ${colorClasses}`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>{sev}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Selector Grid */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
              3. Issue Category (Manual / AI)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => {
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`p-2.5 rounded-2xl border text-xs font-extrabold transition-all duration-200 flex flex-col items-center justify-center gap-1.5 text-center ${
                      isSelected
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/20'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <CategoryIcon category={cat} className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-emerald-600'}`} />
                    <span className="text-[10px] leading-tight line-clamp-1">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title Input */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
              4. Issue Title (Editable)
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deep Pothole outside Sector 4 Gate"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition"
            />
          </div>

          {/* Description Input */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
              5. Detailed Description (Editable)
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue, hazards, duration, landmark..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition"
            />
          </div>
        </div>

        {/* Right Location & Map Column */}
        <div className="space-y-6 bg-white p-7 rounded-3xl border border-slate-200/80 shadow-md flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">GPS Location Pin</label>
                <p className="text-xs text-slate-500 font-semibold">Click button or tap map to adjust pin</p>
              </div>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={detectingGps}
                className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/60 rounded-xl text-xs font-black transition flex items-center gap-1.5"
              >
                {detectingGps ? (
                  <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />
                ) : (
                  <Crosshair className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
                )}
                {detectingGps ? 'Detecting GPS...' : 'Use My Current Location'}
              </button>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">Street Landmark / Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Near Central Park Gate 2, Main Street"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none transition"
              />
            </div>

            {/* Interactive map picker */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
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

          <button
            type="submit"
            disabled={submitting || analyzingAi}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/35 hover:-translate-y-0.5 transition flex items-center justify-center gap-2"
          >
            {submitting ? (
              <span>Checking Duplicates & Submitting...</span>
            ) : (
              <>
                <PlusCircle className="w-5 h-5 stroke-[2.5]" />
                <span>Submit Public Complaint</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Duplicate Alert Modal */}
      {duplicateModalOpen && (
        <div className="fixed inset-0 z-[1000] overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-md sm:p-6">
          <div className="mx-auto my-6 w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl animate-in fade-in zoom-in duration-200 sm:my-8 max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-md">
              <AlertTriangle className="w-8 h-8 stroke-[2.5]" />
            </div>

            <div className="text-center space-y-2 pt-3">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Nearby Issue Detected!</h3>
              <p className="text-xs text-slate-600 font-semibold">
                A report already exists within 30 meters of your selected location:
              </p>
            </div>

            {duplicateComplaint && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 uppercase tracking-wider">
                    {duplicateComplaint.category}
                  </span>
                  <span className="text-xs font-black text-emerald-700">
                    {duplicateComplaint.reportCount} Citizens Supported
                  </span>
                </div>
                <h4 className="font-extrabold text-slate-900 text-sm">{duplicateComplaint.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2">{duplicateComplaint.description}</p>
              </div>
            )}

            <div className="space-y-2.5 pt-4">
              <button
                type="button"
                onClick={handleSupportDuplicate}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl transition shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2"
              >
                <ThumbsUp className="w-4 h-4 stroke-[2.5]" />
                <span>Yes! Support Existing Report</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  setDuplicateModalOpen(false);
                  setSubmitting(true);
                  await proceedSubmitComplaint();
                }}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs uppercase rounded-2xl transition"
              >
                No, Submit as New Independent Issue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
