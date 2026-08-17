import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { MapPin, ThumbsUp, Calendar, UserCheck, Crosshair, Loader2 } from 'lucide-react';
import CategoryIcon, { getCategorySvgPath } from './CategoryIcon';
import { getCurrentDeviceLocation } from '../services/locationService';
import LocationSearchInput from './LocationSearchInput';

// Custom Leaflet Marker featuring status-colored pin + category icon logo
const createCustomIcon = (status, category = 'Other') => {
  let pinColor = '#ef4444'; // Reported / Assigned (Red)

  if (status === 'In Progress') {
    pinColor = '#f59e0b'; // In Progress (Amber/Yellow)
  } else if (status === 'Completed' || status === 'Closed') {
    pinColor = '#22c55e'; // Completed / Closed (Green)
  }

  const innerSvgPath = getCategorySvgPath(category);

  // SVG Pin teardrop container with centered category icon logo
  const svgMarkerHtml = `
    <div style="position: relative; width: 44px; height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));">
      <svg width="44" height="52" viewBox="0 0 44 52" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Teardrop Pin Body -->
        <path d="M22 0C9.84974 0 0 9.84974 0 22C0 36 22 52 22 52C22 52 44 36 44 22C44 9.84974 34.1503 0 22 0Z" fill="${pinColor}" stroke="#ffffff" stroke-width="2"/>
        <!-- Inner White Circle for Icon Logo -->
        <circle cx="22" cy="20" r="14" fill="#ffffff"/>
      </svg>
      <!-- Category Icon inside white circle -->
      <div style="position: absolute; top: 8px; left: 10px; width: 24px; height: 24px; color: ${pinColor}; display: flex; align-items: center; justify-content: center;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          ${innerSvgPath}
        </svg>
      </div>
    </div>
  `;

  return L.divIcon({
    html: svgMarkerHtml,
    className: 'custom-category-marker',
    iconSize: [44, 52],
    iconAnchor: [22, 52],
    popupAnchor: [0, -48]
  });
};

function LocationPicker({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      }
    }
  });
  return null;
}

function RecenterMap({ center, zoom }) {
  const map = useMap();

  useEffect(() => {
    if (center && center[0] != null && center[1] != null && !isNaN(center[0]) && !isNaN(center[1])) {
      map.invalidateSize();
      map.flyTo(center, zoom || 15, {
        animate: true,
        duration: 1.2
      });
    }
  }, [map, center[0], center[1], zoom]);

  return null;
}

import { useAuth } from '../context/AuthContext';

export default function InteractiveMap({
  complaints = [],
  center = [28.6139, 77.2090], // Default New Delhi center
  zoom = 12,
  interactiveSelection = false,
  selectedLocation = null,
  onLocationSelect = null,
  showSearch = true,
  height = '500px'
}) {
  const { userLocation } = useAuth();
  const [mapLocating, setMapLocating] = useState(false);
  const [currentCenter, setCurrentCenter] = useState(center);
  const [currentZoom, setCurrentZoom] = useState(zoom);

  useEffect(() => {
    const isDefaultCenter = center[0] === 28.6139 && center[1] === 77.2090;
    if (isDefaultCenter && userLocation && userLocation.lat && userLocation.lng) {
      setCurrentCenter([userLocation.lat, userLocation.lng]);
      setCurrentZoom(15);
    } else {
      setCurrentCenter(center);
      setCurrentZoom(zoom);
    }
  }, [center[0], center[1], zoom, userLocation]);

  const handleSearchSelect = (searchLat, searchLng, addressName) => {
    setCurrentCenter([searchLat, searchLng]);
    setCurrentZoom(16);
    if (onLocationSelect) {
      onLocationSelect(searchLat, searchLng, addressName);
    }
  };

  return (
    <div style={{ height }} className="w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative">
      <MapContainer
        center={currentCenter}
        zoom={currentZoom}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <RecenterMap center={currentCenter} zoom={currentZoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {showSearch && (
          <div className="absolute top-3 left-3 z-[400] w-56 sm:w-72">
            <LocationSearchInput
              onSelectLocation={handleSearchSelect}
              placeholder="Search location or city..."
            />
          </div>
        )}

        {interactiveSelection && (
          <LocationPicker onLocationSelect={onLocationSelect} />
        )}

        {interactiveSelection && (
          <button
            type="button"
            onClick={async () => {
              setMapLocating(true);
              try {
                const loc = await getCurrentDeviceLocation();
                setCurrentCenter([loc.lat, loc.lng]);
                setCurrentZoom(16);
                if (onLocationSelect) {
                  onLocationSelect(loc.lat, loc.lng, loc.address);
                }
              } catch (err) {
                alert(err.message || 'Could not fetch device location.');
              } finally {
                setMapLocating(false);
              }
            }}
            disabled={mapLocating}
            title="Use My Current GPS Location"
            className="absolute top-3 right-3 z-[400] bg-white hover:bg-slate-50 text-slate-800 px-3 py-2 rounded-xl shadow-lg border border-slate-200 transition flex items-center gap-1.5 text-xs font-bold"
          >
            {mapLocating ? (
              <Loader2 className="w-4 h-4 text-brand-600 animate-spin" />
            ) : (
              <Crosshair className="w-4 h-4 text-brand-600" />
            )}
            <span>Locate Me</span>
          </button>
        )}

        {selectedLocation && (
          <Marker
            position={[Number(selectedLocation.lat), Number(selectedLocation.lng)]}
            icon={createCustomIcon('Reported', 'Other')}
          >
            <Popup>
              <div className="p-1 font-sans">
                <p className="font-semibold text-slate-800 text-sm">Selected Location</p>
                <p className="text-xs text-slate-500">This point will be used for the report location.</p>
              </div>
            </Popup>
          </Marker>
        )}

        {complaints.map((c, index) => {
          const lat = Number(c.latitude);
          const lng = Number(c.longitude);
          if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) return null;

          // Generate category-specific icon logo inside status-colored pin
          const icon = createCustomIcon(c.status, c.category);
          const formattedDate = c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Recent';
          const markerKey = c._id || `cmp_marker_${index}_${lat}_${lng}`;

          return (
            <Marker key={markerKey} position={[lat, lng]} icon={icon}>
              <Popup maxWidth={300} minWidth={240}>
                <div className="p-1 font-sans space-y-2">
                  {c.image && (
                    <img
                      src={c.image}
                      alt={c.title}
                      className="w-full h-28 object-cover rounded-lg mb-2"
                    />
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase flex items-center gap-1">
                      <CategoryIcon category={c.category} className="w-3 h-3 text-slate-600" />
                      {c.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        c.status === 'Completed' || c.status === 'Closed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : c.status === 'In Progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-1">{c.title}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>

                  <div className="pt-2 border-t border-slate-100 flex flex-col gap-1 text-[11px] text-slate-500">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span className="truncate">{c.address || 'GPS Location'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-3 h-3 text-brand-600" />
                        <strong>{c.reportCount || 1}</strong> Citizens Supported
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {formattedDate}
                      </span>
                    </div>
                    {c.assignedWorker && (
                      <div className="flex items-center gap-1 text-slate-700 font-semibold pt-1">
                        <UserCheck className="w-3 h-3 text-blue-600" />
                        Assigned to: {c.assignedWorker.name || 'Repair Worker'}
                      </div>
                    )}
                  </div>

                  <Link
                    to={`/complaint/${c._id}`}
                    className="block w-full text-center mt-2 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold hover:bg-slate-800 transition"
                  >
                    View Details
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Legend Badge */}
      <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl shadow-md border border-slate-200 flex items-center gap-4 text-xs font-semibold text-slate-700">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Reported
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> In Progress
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Completed
        </span>
      </div>
    </div>
  );
}
