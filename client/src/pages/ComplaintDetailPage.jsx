import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import InteractiveMap from '../components/InteractiveMap';
import LocationSearchInput from '../components/LocationSearchInput';
import CategoryIcon, { CATEGORY_COLORS } from '../components/CategoryIcon';
import { getCurrentDeviceLocation, reverseGeocode } from '../services/locationService';
import {
  MapPin,
  ThumbsUp,
  Calendar,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Edit3,
  Camera,
  Crosshair,
  X,
  Save,
  Loader2,
  Trash2,
  Clock,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../utils/imageUrl';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mainImgError, setMainImgError] = useState(false);
  const [compImgError, setCompImgError] = useState(false);

  // Edit Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('Potholes');
  const [editAddress, setEditAddress] = useState('');
  const [editLat, setEditLat] = useState(28.6139);
  const [editLng, setEditLng] = useState(77.2090);
  const [editZoom, setEditZoom] = useState(15);
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState(null);
  const [detectingGps, setDetectingGps] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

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

  const handleDeleteClick = async () => {
    const confirmMessage = user?.role === 'committee' || user?.role === 'admin'
      ? 'Are you sure you want to delete this report? As a municipal officer, this will permanently remove it for all users.'
      : 'Are you sure you want to delete this report? This action cannot be undone.';

    if (window.confirm(confirmMessage)) {
      try {
        setLoading(true);
        await API.delete(`/complaints/${id}`);
        navigate(user?.role === 'committee' || user?.role === 'admin' ? '/committee-dashboard' : '/');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete report.');
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const res = await API.get(`/complaints/${id}`);
      setComplaint(res.data);
    } catch (err) {
      setError('Complaint not found or error loading details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSupport = async () => {
    try {
      const res = await API.put(`/complaints/${id}/support`);
      setComplaint(res.data);
    } catch (err) {
      console.error('Failed to support:', err);
    }
  };

  const handleOpenEditModal = () => {
    if (!complaint) return;
    setEditTitle(complaint.title);
    setEditDescription(complaint.description);
    setEditCategory(complaint.category);
    setEditAddress(complaint.address || '');
    setEditLat(complaint.latitude || 28.6139);
    setEditLng(complaint.longitude || 77.2090);
    setEditZoom(15);
    setEditImagePreview(complaint.image || null);
    setEditImageFile(null);
    setEditModalOpen(true);
  };

  const handleDetectLocation = async () => {
    setDetectingGps(true);
    try {
      const { lat, lng, address: fetchedAddr } = await getCurrentDeviceLocation();
      setEditLat(lat);
      setEditLng(lng);
      setEditZoom(16);
      setEditAddress(fetchedAddr);
    } catch (err) {
      setEditError(err.message || 'Could not fetch location.');
    } finally {
      setDetectingGps(false);
    }
  };

  const handleMapSelect = async (lat, lng, customAddress) => {
    setEditLat(lat);
    setEditLng(lng);
    setEditZoom(16);
    if (customAddress) {
      setEditAddress(customAddress);
    } else {
      setEditAddress('Fetching location address...');
      const addr = await reverseGeocode(lat, lng);
      setEditAddress(addr);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditImageFile(file);
      setEditImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);

    const formData = new FormData();
    formData.append('title', editTitle);
    formData.append('description', editDescription);
    formData.append('category', editCategory);
    formData.append('latitude', editLat);
    formData.append('longitude', editLng);
    formData.append('address', editAddress);

    if (editImageFile) {
      formData.append('image', editImageFile);
    }

    try {
      const res = await API.put(`/complaints/${id}/edit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setComplaint(res.data);
      setEditModalOpen(false);
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to save complaint changes.');
    } finally {
      setSavingEdit(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-slate-500 font-medium text-sm">Loading complaint details...</div>;
  }

  if (error || !complaint) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">{error || 'Complaint Not Found'}</h2>
        <Link to="/" className="inline-block px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-medium">
          Return to Home Feed
        </Link>
      </div>
    );
  }

  const {
    title,
    description,
    category,
    severity = 'Moderate',
    image,
    status,
    reportCount,
    address,
    latitude,
    longitude,
    createdAt,
    assignedWorker,
    completionImage,
    remarks
  } = complaint;

  const complaintOwnerId = complaint.createdBy?._id || complaint.createdBy;
  const isCreator = user && String(complaintOwnerId) === String(user._id);
  const isCommitteeOrAdmin = user && (user.role === 'committee' || user.role === 'admin');
  const isWorker = user && user.role === 'worker';

  const canEdit = user && !isWorker && (isCommitteeOrAdmin || isCreator);
  const canDelete = user && !isWorker && (isCommitteeOrAdmin || isCreator);

  // Status Stepper Steps
  const steps = [
    { label: 'Reported', active: true, done: true },
    { label: 'Assigned', active: Boolean(assignedWorker || status === 'Assigned' || status === 'In Progress' || status === 'Completed' || status === 'Closed'), done: Boolean(assignedWorker || status === 'Assigned' || status === 'In Progress' || status === 'Completed' || status === 'Closed') },
    { label: 'In Progress', active: status === 'In Progress' || status === 'Completed' || status === 'Closed', done: status === 'Completed' || status === 'Closed' },
    { label: 'Resolved', active: status === 'Completed' || status === 'Closed', done: status === 'Completed' || status === 'Closed' }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Reports</span>
        </Link>
        <span className="text-[11px] text-slate-400 font-mono">
          ID: {complaint._id}
        </span>
      </div>

      {/* Resolution Status Stepper Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between max-w-2xl mx-auto relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 -translate-y-1/2 z-0 hidden sm:block"></div>
          {steps.map((step, idx) => (
            <div key={idx} className="relative z-10 flex flex-col items-center gap-1.5 bg-white px-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                  step.done
                    ? 'bg-emerald-600 text-white'
                    : step.active
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                }`}
              >
                {step.done ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
              </div>
              <span className={`text-[11px] font-medium ${step.active ? 'text-slate-900 font-semibold' : 'text-slate-400'}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2-Column Main View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left 8 Cols: Issue Details, Photos, Logs, Actions */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Info Card */}
          <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-md border text-xs font-medium flex items-center gap-1 ${CATEGORY_COLORS[category] || 'bg-slate-50 text-slate-800 border-slate-200'}`}>
                  <CategoryIcon category={category} className="w-3.5 h-3.5" />
                  <span>{category}</span>
                </span>
                <span className="px-2.5 py-1 rounded-md border text-xs font-medium bg-slate-50 text-slate-700 border-slate-200">
                  {severity} Priority
                </span>
              </div>

              <span
                className={`px-3 py-1 rounded-md text-xs font-semibold border ${
                  status === 'Completed' || status === 'Closed'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : status === 'In Progress' || status === 'Assigned'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-red-50 text-red-800 border-red-200'
                }`}
              >
                {status}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
              {title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 border-y border-slate-100 py-3">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                <span className="text-slate-700 font-medium">{address || 'GPS Coordinates'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Reported on {new Date(createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ThumbsUp className="w-3.5 h-3.5 text-sky-600" />
                <span><strong className="text-slate-900 font-semibold">{reportCount}</strong> {reportCount === 1 ? 'supporter' : 'supporters'}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Report Description</h3>
              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">{description}</p>
            </div>

            {/* Actions Bar */}
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleSupport}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-medium text-xs rounded-lg transition flex items-center gap-1.5 shadow-xs"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Support Report (+1)</span>
              </button>

              {canEdit && (
                <button
                  onClick={handleOpenEditModal}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium text-xs rounded-lg transition flex items-center gap-1.5 shadow-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Report</span>
                </button>
              )}

              {canDelete && (
                <button
                  onClick={handleDeleteClick}
                  className="px-4 py-2 bg-white hover:bg-red-50 text-red-700 border border-red-200 font-medium text-xs rounded-lg transition flex items-center gap-1.5 shadow-xs ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>

          {/* Photo Comparison: Initial Issue Photo vs Repair Completion Proof */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                  <span>Reported Defect Photo</span>
                </h3>
              </div>
              {image && !mainImgError ? (
                <img
                  src={getImageUrl(image)}
                  alt="Reported Issue"
                  onError={() => setMainImgError(true)}
                  className="w-full h-52 object-cover rounded-lg border border-slate-100"
                />
              ) : (
                <div className="w-full h-52 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400 text-xs font-medium border border-slate-100">
                  {mainImgError ? 'Image unavailable (file removed or expired)' : 'No initial photo uploaded'}
                </div>
              )}
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 text-xs flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Repair Completion Proof</span>
                </h3>
                {completionImage && (
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Verified Proof
                  </span>
                )}
              </div>
              {completionImage && !compImgError ? (
                <img
                  src={getImageUrl(completionImage)}
                  alt="Completion Proof"
                  onError={() => setCompImgError(true)}
                  className="w-full h-52 object-cover rounded-lg border border-slate-100"
                />
              ) : (
                <div className="w-full h-52 bg-slate-50 rounded-lg flex flex-col items-center justify-center text-slate-400 text-xs font-medium text-center p-4 border border-slate-100 gap-1">
                  <Clock className="w-5 h-5 text-slate-300" />
                  <span>{compImgError ? 'Completion image unavailable' : 'Pending repair completion photo from assigned worker crew'}</span>
                </div>
              )}
            </div>
          </div>

          {/* Worker Field Remarks Log */}
          {remarks && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <h3 className="font-semibold text-slate-900 text-xs uppercase tracking-wider text-slate-500">
                Worker Field Remarks
              </h3>
              <p className="text-slate-800 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200 italic">
                "{remarks}"
              </p>
            </div>
          )}
        </div>

        {/* Right 4 Cols: Location Map & Municipal Assignment Details */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Location Map Card */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="font-semibold text-slate-900 text-xs uppercase tracking-wider text-slate-500">
              Location Map
            </h3>
            <div className="rounded-lg overflow-hidden border border-slate-200 shadow-2xs">
              <InteractiveMap
                center={[latitude, longitude]}
                zoom={15}
                complaints={[complaint]}
                height="220px"
                showSearch={false}
              />
            </div>
            <div className="pt-2 text-xs text-slate-600 space-y-1">
              <p className="font-medium text-slate-800">{address || 'GPS Coordinates'}</p>
              <p className="text-[11px] text-slate-400 font-mono">
                {latitude.toFixed(5)}, {longitude.toFixed(5)}
              </p>
            </div>
          </div>

          {/* Municipal Staffing Info */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="font-semibold text-slate-900 text-xs uppercase tracking-wider text-slate-500">
              Municipal Assignment
            </h3>
            {assignedWorker ? (
              <div className="p-3 bg-indigo-50/70 rounded-lg border border-indigo-100 space-y-1">
                <span className="text-[10px] font-semibold text-indigo-800 uppercase">Assigned Field Crew</span>
                <p className="font-semibold text-slate-900 text-xs">{assignedWorker.name}</p>
                <p className="text-[11px] text-slate-500">{assignedWorker.email}</p>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-500 text-center">
                Pending assignment by municipal committee
              </div>
            )}
          </div>
        </div>

      </div>

      {/* EDIT COMPLAINT MODAL */}
      {editModalOpen && (
        <div className="fixed inset-0 z-[1000] overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs flex items-center justify-center">
          <div className="mx-auto w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-5 max-h-[calc(100dvh-3rem)] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-sky-600" />
                <span>Edit Report Details & Location</span>
              </h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              {editError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-medium flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <span>{editError}</span>
                </div>
              )}
              {/* Category Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Category</label>
                <div className="grid grid-cols-3 gap-2">
                  {categories.map((cat) => {
                    const isSelected = editCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setEditCategory(cat)}
                        className={`p-2 rounded-lg border text-xs transition flex items-center gap-1.5 text-left ${
                          isSelected
                            ? 'bg-slate-900 border-slate-900 text-white font-medium shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <CategoryIcon category={cat} className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-600'}`} />
                        <span className="truncate">{cat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title & Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Issue Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none"
                />
              </div>

              {/* Image Editor */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Replace Uploaded Image</label>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-3 text-center hover:border-slate-400 transition cursor-pointer bg-slate-50 relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {editImagePreview ? (
                    <div>
                      <img src={getImageUrl(editImagePreview)} alt="Preview" className="w-full h-36 object-cover rounded-md" />
                      <p className="text-xs text-sky-700 font-medium mt-1.5">Click to replace image</p>
                    </div>
                  ) : (
                    <div className="py-3 space-y-1">
                      <Camera className="w-5 h-5 text-slate-500 mx-auto" />
                      <p className="text-xs font-semibold text-slate-700">Upload replacement photo</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Location Editor */}
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">Update Location & Pin</label>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingGps}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-medium flex items-center gap-1"
                  >
                    {detectingGps ? (
                      <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin" />
                    ) : (
                      <Crosshair className="w-3.5 h-3.5 text-sky-600" />
                    )}
                    <span>{detectingGps ? 'Locating...' : 'Use GPS'}</span>
                  </button>
                </div>

                <LocationSearchInput
                  value={editAddress}
                  onChange={(newAddr) => setEditAddress(newAddr)}
                  onSelectLocation={(selectedLat, selectedLng, selectedAddr) => {
                    setEditLat(selectedLat);
                    setEditLng(selectedLng);
                    setEditAddress(selectedAddr);
                    setEditZoom(16);
                  }}
                  placeholder="Search new location, landmark or street..."
                />

                <div className="rounded-lg overflow-hidden border border-slate-200">
                  <InteractiveMap
                    center={[editLat, editLng]}
                    zoom={editZoom}
                    interactiveSelection={true}
                    selectedLocation={{ lat: editLat, lng: editLng }}
                    onLocationSelect={handleMapSelect}
                    showSearch={false}
                    height="200px"
                  />
                </div>
              </div>

              {/* Save Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="flex-1 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg shadow-xs transition flex items-center justify-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingEdit ? 'Saving Changes...' : 'Save Updated Report'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
