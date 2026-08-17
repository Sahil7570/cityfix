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
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-700 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mx-auto">
            <MapPin className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">Set Your Map Location</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            CityFix needs your location to center your live city map and alert local municipal authorities automatically.
          </p>
        </div>

        {successMsg ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={handleUseGps}
              disabled={loading}
              className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-brand-600/30 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Detecting GPS Location...</span>
                </>
              ) : (
                <>
                  <Crosshair className="w-4 h-4" />
                  <span>Use My Current Location (GPS)</span>
                </>
              )}
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[11px] font-bold text-slate-400 uppercase">Or search city/area</span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            <LocationSearchInput
              onSelectLocation={handleSelectSearchLocation}
              placeholder="Search city, street or neighborhood..."
            />

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 text-xs text-slate-500 hover:text-slate-800 font-semibold"
            >
              Skip for now (Use Default City Center)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
