import React from 'react';
import {
  AlertTriangle,
  Construction,
  LightbulbOff,
  Trash2,
  Droplets,
  Disc,
  ShieldAlert,
  Trees,
  HelpCircle
} from 'lucide-react';

export const CATEGORY_ICONS = {
  'Potholes': AlertTriangle,
  'Broken roads': Construction,
  'Non-working street lights': LightbulbOff,
  'Garbage dumps': Trash2,
  'Water leakage': Droplets,
  'Open manholes': Disc,
  'Broken traffic signals': ShieldAlert,
  'Park damage': Trees,
  'Other': HelpCircle
};

export const CATEGORY_COLORS = {
  'Potholes': 'bg-amber-100 text-amber-800 border-amber-300',
  'Broken roads': 'bg-orange-100 text-orange-800 border-orange-300',
  'Non-working street lights': 'bg-indigo-100 text-indigo-800 border-indigo-300',
  'Garbage dumps': 'bg-stone-100 text-stone-800 border-stone-300',
  'Water leakage': 'bg-blue-100 text-blue-800 border-blue-300',
  'Open manholes': 'bg-rose-100 text-rose-800 border-rose-300',
  'Broken traffic signals': 'bg-red-100 text-red-800 border-red-300',
  'Park damage': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  'Other': 'bg-slate-100 text-slate-800 border-slate-300'
};

// Return inline SVG paths for Leaflet Map Custom Marker generation
export const getCategorySvgPath = (category) => {
  switch (category) {
    case 'Potholes':
      // Warning Triangle / Hole
      return `<polygon points="12,4 21,19 3,19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16" r="1" fill="currentColor"/>`;
    case 'Broken roads':
      // Construction Barrier / Cone
      return `<path d="M4 19h16M7 19l2.5-9h5L17 19M10 14h4M10.5 10h3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'Non-working street lights':
      // Lightbulb Off
      return `<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-6 6c0 2.5 1.5 4.5 3 6h6c1.5-1.5 3-3.5 3-6a6 6 0 0 0-6-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="4" y1="4" x2="20" y2="20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    case 'Garbage dumps':
      // Trash Can
      return `<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'Water leakage':
      // Water Drops
      return `<path d="M12 2.5s-6 7-6 10.5a6 6 0 0 0 12 0c0-3.5-6-10.5-6-10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'Open manholes':
      // Disc / Circular hatch
      return `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    case 'Broken traffic signals':
      // Traffic Light
      return `<rect x="7" y="3" width="10" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="7" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="17" r="1.5" fill="currentColor"/>`;
    case 'Park damage':
      // Tree
      return `<path d="M12 2L5 13h4l-3 6h12l-3-6h4L12 2zM12 19v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    default:
      // General Pin / Help
      return `<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
  }
};

export default function CategoryIcon({ category, className = "w-4 h-4" }) {
  const IconComponent = CATEGORY_ICONS[category] || HelpCircle;
  return <IconComponent className={className} />;
}
