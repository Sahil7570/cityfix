import React, { useState } from 'react';
import { MapPin, Crosshair, Loader2, X, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LocationSearchInput from './LocationSearchInput';

export default function PostLoginLocationModal({ isOpen, onClose }) {
  const { userLocation, detectAndSaveLocation, setUserLocation } = useAuth();
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleUseGps = async () => {
    setLoading(true);
    setSuccessMsg('');
    const loc = await detectAndSaveLocation();
    setLoading(false);
    if (loc) {
      setSuccessMsg(`Location set: ${loc.address.split(',')[0]}`);
      setTimeout(() => {
        onClose();
      }, 1200);
    }
  };

  const handleSelectSearchLocation = (lat, lng, address) => {
    const locObj = { lat, lng, address };
    setUserLocation(locObj);
    localStorage.setItem('cityfix_user_location', JSON.stringify(locObj));
    setSuccessMsg(`Location set: ${address.split(',')[0]}`);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md rounded-xl p-6 border border-slate-200 shadow-xl space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-700 rounded-md transition"
          aria-label="Close location prompt"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-1.5">
          <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center mx-auto">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Set Your Local City Area</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Set your neighborhood to view relevant local complaints and center your live map automatically.
          </p>
        </div>

        {successMsg ? (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={handleUseGps}
              disabled={loading}
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-medium text-xs rounded-lg shadow-xs transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Detecting GPS Location...</span>
                </>
              ) : (
                <>
                  <Crosshair className="w-4 h-4" />
                  <span>Use Device GPS Location</span>
                </>
              )}
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[11px] font-medium text-slate-400 uppercase">Or search city/area</span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            <LocationSearchInput
              onSelectLocation={handleSelectSearchLocation}
              placeholder="Search street, area or landmark..."
            />

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 font-medium transition"
            >
              Skip for now (Use Default City Center)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
