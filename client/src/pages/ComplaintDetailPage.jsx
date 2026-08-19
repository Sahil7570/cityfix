import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import InteractiveMap from '../components/InteractiveMap';
import CategoryIcon from '../components/CategoryIcon';
import { getCurrentDeviceLocation, reverseGeocode } from '../services/locationService';
import {
  MapPin,
  ThumbsUp,
  Calendar,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Edit3,
  Camera,
  Crosshair,
  X,
  Save,
  Loader2,
  Trash2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
  
  const navigate = useNavigate();

  const handleDeleteClick = async () => {
    if (window.confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
      try {
        setLoading(true);
        await API.delete(`/complaints/${id}`);
        navigate('/');
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete report.');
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
      alert(err.message || 'Could not fetch location.');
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
      alert(err.response?.data?.message || 'Failed to save complaint changes.');
    } finally {
      setSavingEdit(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading complaint detail...</div>;
  }

  if (error || !complaint) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">{error || 'Complaint Not Found'}</h2>
        <Link to="/" className="inline-block px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Return to Home
        </Link>
      </div>
    );
  }

  const {
    title,
    description,
    category,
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
  const canEdit = user && (user.role === 'committee' || String(complaintOwnerId) === String(user._id));
  const canDelete = user && String(complaintOwnerId) === String(user._id);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Back Button */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Complaints
      </Link>

      {/* Main Header Card */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-slate-100 font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
              <CategoryIcon category={category} className="w-4 h-4 text-brand-600" />
              {category}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              ID: {complaint._id.substring(0, 10)}...
            </span>
          </div>

          <span
            className={`px-4 py-1.5 rounded-full font-extrabold text-xs shadow-sm ${
              status === 'Completed' || status === 'Closed'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                : status === 'In Progress'
                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                : 'bg-red-100 text-red-800 border border-red-200'
            }`}
          >
            {status}
          </span>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900">{title}</h1>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500 border-y border-slate-100 py-3">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-brand-600" />
            <span className="font-semibold text-slate-800">{address || 'GPS Location'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>Reported on {new Date(createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ThumbsUp className="w-4 h-4 text-brand-600" />
            <strong className="text-slate-900">{reportCount}</strong> Citizens Supported
          </div>
        </div>

        <p className="text-slate-700 text-sm leading-relaxed">{description}</p>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            onClick={handleSupport}
            className="px-5 py-2.5 bg-brand-50 hover:bg-brand-100 text-brand-700 font-extrabold text-xs rounded-xl transition flex items-center gap-2 border border-brand-200"
          >
            <ThumbsUp className="w-4 h-4" />
            Support This Civic Report (+1)
          </button>

          {canEdit && (
            <button
              onClick={handleOpenEditModal}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl transition flex items-center gap-2 shadow-sm"
            >
              <Edit3 className="w-4 h-4" />
              Edit Report (Image, Location, Details)
            </button>
          )}

          {canDelete && (
            <button
              onClick={handleDeleteClick}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl transition flex items-center gap-2 shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              Delete Report
            </button>
          )}
        </div>
      </div>

      {/* Image Comparison: Original Issue Photo vs Completion Photo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500" />
            Original Reported Photo Evidence
          </h3>
          {image ? (
            <img src={image} alt="Original Issue" className="w-full h-64 object-cover rounded-2xl border border-slate-100" />
          ) : (
            <div className="w-full h-64 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 text-xs font-semibold">
              No Photo Uploaded
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Repair Completion Proof Photo
          </h3>
          {completionImage ? (
            <img src={completionImage} alt="Completion Proof" className="w-full h-64 object-cover rounded-2xl border border-slate-100" />
          ) : (
            <div className="w-full h-64 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 text-xs font-medium text-center px-4">
              Pending repair completion photo from assigned worker crew
            </div>
          )}
        </div>
      </div>

      {/* Remarks & Worker Details */}
      {(assignedWorker || remarks) && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base">Assignment & Field Work Logs</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {assignedWorker && (
              <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-100 space-y-1">
                <span className="font-bold text-blue-800 uppercase text-[10px]">Assigned Worker Team</span>
                <p className="font-extrabold text-slate-900 text-sm">{assignedWorker.name}</p>
                <p className="text-slate-600">{assignedWorker.email}</p>
              </div>
            )}
            {remarks && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-bold text-slate-700 uppercase text-[10px]">Worker Field Remarks</span>
                <p className="text-slate-800 font-medium">"{remarks}"</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GPS Map View */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-extrabold text-slate-900 text-base">Location GPS Coordinates</h3>
        <InteractiveMap
          center={[latitude, longitude]}
          zoom={15}
          complaints={[complaint]}
          height="320px"
        />
      </div>

      {/* EDIT COMPLAINT MODAL */}
      {editModalOpen && (
        <div className="fixed inset-0 z-[1000] overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm sm:p-6">
          <div className="mx-auto my-4 w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:my-8 max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-brand-600" />
                Edit Complaint Details & Image
              </h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-5">
              {/* Category Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Category</label>
                <div className="grid grid-cols-3 gap-2">
                  {categories.map((cat) => {
                    const isSelected = editCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setEditCategory(cat)}
                        className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 text-left ${
                          isSelected
                            ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <CategoryIcon category={cat} className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-brand-600'}`} />
                        <span className="truncate">{cat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title & Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Issue Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              {/* Image Editor */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Update Uploaded Image</label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:border-brand-500 transition cursor-pointer bg-slate-50 relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {editImagePreview ? (
                    <div>
                      <img src={editImagePreview} alt="Preview" className="w-full h-40 object-cover rounded-xl" />
                      <p className="text-xs text-brand-600 font-bold mt-2">Click to replace image</p>
                    </div>
                  ) : (
                    <div className="py-4 space-y-1">
                      <Camera className="w-6 h-6 text-brand-600 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">Click to upload new replacement photo</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Location Editor */}
              <div className="space-y-3 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 uppercase">Update Location & Address</label>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingGps}
                    className="px-3 py-1.5 bg-brand-50 text-brand-700 rounded-xl text-xs font-bold hover:bg-brand-100 flex items-center gap-1"
                  >
                    {detectingGps ? (
                      <Loader2 className="w-3.5 h-3.5 text-brand-600 animate-spin" />
                    ) : (
                      <Crosshair className="w-3.5 h-3.5" />
                    )}
                    {detectingGps ? 'Detecting GPS...' : 'Use GPS'}
                  </button>
                </div>

                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="Street / Landmark Address"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />

                <InteractiveMap
                  center={[editLat, editLng]}
                  zoom={editZoom}
                  interactiveSelection={true}
                  selectedLocation={{ lat: editLat, lng: editLng }}
                  onLocationSelect={handleMapSelect}
                  height="220px"
                />
              </div>

              {/* Save Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  {savingEdit ? 'Saving Changes...' : 'Save Updated Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
