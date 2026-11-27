import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';

export default function LocationSearchInput({
  value,
  onChange,
  onSelectLocation,
  placeholder = "Search city, street or landmark...",
  className = ""
}) {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Sync with external value changes (e.g., GPS detect or map pin click)
  useEffect(() => {
    if (value !== undefined) {
      setQuery(value || '');
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Only fetch suggestions if query is at least 3 characters and user is actively searching
    if (!query || query.trim().length < 3) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query.trim())}&limit=5`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data || []);
          setOpen((data || []).length > 0);
        }
      } catch (err) {
        console.error('Location search error:', err);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    const addressName = item.display_name;

    setQuery(addressName);
    if (onChange) {
      onChange(addressName);
    }
    setOpen(false);
    setSuggestions([]);

    if (onSelectLocation) {
      onSelectLocation(lat, lng, addressName);
    }
  };

  const handleChange = (e) => {
    const text = e.target.value;
    setQuery(text);
    if (onChange) {
      onChange(text);
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setOpen(false);
    if (onChange) {
      onChange('');
    }
  };

  const handleKeyDown = async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions.length > 0) {
        handleSelect(suggestions[0]);
      } else if (query.trim().length >= 2) {
        setLoading(true);
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query.trim())}&limit=1`
          );
          if (res.ok) {
            const data = await res.json();
            if (data && data.length > 0) {
              handleSelect(data[0]);
            }
          }
        } catch (err) {
          console.error('Direct location search error:', err);
        } finally {
          setLoading(false);
        }
      }
    }
  };

  return (
    <div ref={dropdownRef} className={`relative w-full ${className}`}>
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (suggestions.length > 0) setOpen(true); }}
          placeholder={placeholder}
          className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-transparent shadow-xs transition"
        />
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin absolute right-3" />
        ) : query ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-600 rounded transition"
            title="Clear location"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : null}
      </div>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-[1000] bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto divide-y divide-slate-100">
          <div className="px-3 py-1.5 bg-slate-50 text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Location Suggestions</span>
            <span>Click to select & pin</span>
          </div>
          {suggestions.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full px-3.5 py-2.5 text-left hover:bg-sky-50/70 transition flex items-start gap-2.5 text-slate-700 group"
            >
              <MapPin className="w-4 h-4 text-sky-600 mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {item.display_name.split(',')[0]}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {item.display_name}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
