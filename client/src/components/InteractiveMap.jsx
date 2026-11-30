import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { MapPin, ThumbsUp, Calendar, UserCheck, Crosshair, Loader2 } from 'lucide-react';
import CategoryIcon, { getCategorySvgPath } from './CategoryIcon';
import { getCurrentDeviceLocation } from '../services/locationService';
import LocationSearchInput from './LocationSearchInput';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../utils/imageUrl';

// Custom Leaflet Marker featuring status-colored pin + category icon logo
const createCustomIcon = (status, category = 'Other') => {
  let pinColor = '#dc2626'; // Reported / Assigned (Red)

  if (status === 'In Progress' || status === 'Assigned') {
    pinColor = '#d97706'; // In Progress (Amber)
  } else if (status === 'Completed' || status === 'Closed') {
    pinColor = '#16a34a'; // Completed / Closed (Green)
  }

  const innerSvgPath = getCategorySvgPath(category);

  // SVG Pin teardrop container with centered category icon logo
  const svgMarkerHtml = `
    <div style="position: relative; width: 38px; height: 46px; display: flex; flex-direction: column; align-items: center; justify-content: center; filter: drop-shadow(0 2px 4px rgba(15,23,42,0.25)); cursor: pointer;">
      <svg width="38" height="46" viewBox="0 0 44 52" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 0C9.84974 0 0 9.84974 0 22C0 36 22 52 22 52C22 52 44 36 44 22C44 9.84974 34.1503 0 22 0Z" fill="${pinColor}" stroke="#ffffff" stroke-width="2.5"/>
        <circle cx="22" cy="20" r="14" fill="#ffffff"/>
      </svg>
      <div style="position: absolute; top: 7px; left: 8px; width: 22px; height: 22px; color: ${pinColor}; display: flex; align-items: center; justify-content: center;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          ${innerSvgPath}
        </svg>
      </div>
    </div>
  `;

  return L.divIcon({
    html: svgMarkerHtml,
    className: 'custom-category-marker',
    iconSize: [38, 46],
    iconAnchor: [19, 46],
    popupAnchor: [0, -42]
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
        duration: 1.0
      });
    }
  }, [map, center[0], center[1], zoom]);

  return null;
}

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
  const [locateError, setLocateError] = useState('');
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
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border border-slate-200 shadow-xs relative bg-slate-100">
      <MapContainer
        center={currentCenter}
        zoom={currentZoom}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <RecenterMap center={currentCenter} zoom={currentZoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {showSearch && (
          <div className="absolute top-3 left-3 z-[400] w-60 sm:w-72">
            <LocationSearchInput
              onSelectLocation={handleSearchSelect}
              placeholder="Search street, area or landmark..."
            />
          </div>
        )}

        {interactiveSelection && (
          <LocationPicker onLocationSelect={onLocationSelect} />
        )}

        {locateError && (
          <div className="absolute top-14 right-3 z-[400] bg-red-600 text-white text-[11px] font-medium px-3 py-1.5 rounded-lg shadow-md max-w-xs">
            {locateError}
          </div>
        )}

        {interactiveSelection && (
          <button
            type="button"
            onClick={async () => {
              setMapLocating(true);
              setLocateError('');
              try {
                const loc = await getCurrentDeviceLocation();
                setCurrentCenter([loc.lat, loc.lng]);
                setCurrentZoom(16);
                if (onLocationSelect) {
                  onLocationSelect(loc.lat, loc.lng, loc.address);
                }
              } catch (err) {
                setLocateError(err.message || 'Could not fetch device location.');
                setTimeout(() => setLocateError(''), 4500);
              } finally {
                setMapLocating(false);
              }
            }}
            disabled={mapLocating}
            title="Use current GPS Location"
            className="absolute top-3 right-3 z-[400] bg-white hover:bg-slate-50 text-slate-800 px-3 py-2 rounded-lg shadow-sm border border-slate-300 transition flex items-center gap-1.5 text-xs font-medium"
          >
            {mapLocating ? (
              <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin" />
            ) : (
              <Crosshair className="w-3.5 h-3.5 text-sky-600" />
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
              <div className="p-3 font-sans">
                <p className="font-semibold text-slate-900 text-xs">Selected Location</p>
                <p className="text-[11px] text-slate-500 mt-0.5">This exact position will be saved for your report.</p>
              </div>
            </Popup>
          </Marker>
        )}

        {complaints.map((c, index) => {
          const lat = Number(c.latitude);
          const lng = Number(c.longitude);
          if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) return null;

          const icon = createCustomIcon(c.status, c.category);
          const formattedDate = c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Recent';
          const markerKey = c._id || `cmp_marker_${index}_${lat}_${lng}`;

          return (
            <Marker key={markerKey} position={[lat, lng]} icon={icon}>
              <Popup maxWidth={280} minWidth={240}>
                <div className="p-3 font-sans space-y-2">
                  {c.image && (
                    <img
                      src={getImageUrl(c.image)}
                      alt={c.title}
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      className="w-full h-28 object-cover rounded-md mb-2 border border-slate-200"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 flex items-center gap-1">
                      <CategoryIcon category={c.category} className="w-3 h-3 text-slate-600" />
                      <span>{c.category}</span>
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        c.status === 'Completed' || c.status === 'Closed'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : c.status === 'In Progress' || c.status === 'Assigned'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-red-50 text-red-800 border border-red-200'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <h4 className="font-semibold text-slate-900 text-xs leading-snug line-clamp-2">{c.title}</h4>

                  <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-500">
                    <div className="flex items-start gap-1">
                      <MapPin className="w-3 h-3 text-slate-400 mt-0.5 flex-shrink-0" />
                      <span className="truncate">{c.address || 'GPS Location'}</span>
                    </div>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="flex items-center gap-1 text-slate-700 font-medium">
                        <ThumbsUp className="w-3 h-3 text-sky-600" />
                        <span>{c.reportCount || 1} supported</span>
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Calendar className="w-3 h-3" />
                        <span>{formattedDate}</span>
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/complaint/${c._id}`}
                    className="block w-full text-center mt-2 py-1.5 bg-slate-900 text-white rounded-md text-xs font-medium hover:bg-slate-800 transition"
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
      <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-lg shadow-sm border border-slate-200 flex items-center gap-3 text-xs font-medium text-slate-700">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-600"></span> Reported
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span> In Progress
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-600"></span> Resolved
        </span>
      </div>
    </div>
  );
}
