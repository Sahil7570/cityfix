import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ThumbsUp, Calendar, UserCheck, ArrowRight } from 'lucide-react';
import CategoryIcon, { CATEGORY_COLORS } from './CategoryIcon';
import { getImageUrl } from '../utils/imageUrl';

export default function ComplaintCard({ complaint, onSupport = null }) {
  const [imgError, setImgError] = useState(false);
  const {
    _id,
    title,
    description,
    category,
    severity = 'Moderate',
    image,
    status,
    reportCount,
    address,
    createdAt,
    assignedWorker
  } = complaint;

  const statusBadges = {
    Reported: 'bg-red-50 text-red-800 border-red-200',
    Assigned: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    'In Progress': 'bg-amber-50 text-amber-800 border-amber-200',
    Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Closed: 'bg-slate-100 text-slate-700 border-slate-200'
  };

  const severityBadges = {
    Critical: 'bg-red-50 text-red-700 border-red-200',
    Moderate: 'bg-amber-50 text-amber-800 border-amber-200',
    Minor: 'bg-blue-50 text-blue-700 border-blue-200'
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col overflow-hidden group">
      {/* Card Image */}
      <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden border-b border-slate-100">
        {image && !imgError ? (
          <img
            src={getImageUrl(image)}
            alt={title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50 gap-1.5">
            <CategoryIcon category={category} className="w-8 h-8 text-slate-300" />
            <span className="text-xs font-medium">No photo uploaded</span>
          </div>
        )}
        
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <span className={`px-2 py-0.5 text-xs font-medium rounded-md border shadow-2xs backdrop-blur-xs flex items-center gap-1 ${CATEGORY_COLORS[category] || 'bg-slate-50 text-slate-800 border-slate-200'}`}>
            <CategoryIcon category={category} className="w-3.5 h-3.5" />
            <span>{category}</span>
          </span>
          <span className={`px-2 py-0.5 text-[11px] font-medium rounded-md border shadow-2xs ${severityBadges[severity] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
            {severity}
          </span>
        </div>

        <div className="absolute top-2.5 right-2.5">
          <span
            className={`px-2.5 py-0.5 text-xs font-semibold rounded-md border shadow-2xs backdrop-blur-xs ${
              statusBadges[status] || 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {status}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <Link to={`/complaint/${_id}`}>
            <h3 className="font-semibold text-slate-900 text-base group-hover:text-sky-700 transition line-clamp-1">
              {title}
            </h3>
          </Link>
          <p className="text-slate-600 text-xs mt-1.5 leading-relaxed line-clamp-2">{description}</p>
        </div>

        <div className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
            <span className="truncate text-slate-700 font-medium">{address || 'GPS Coordinates'}</span>
          </div>

          <div className="flex items-center justify-between pt-0.5 text-xs">
            <span className="flex items-center gap-1.5 text-slate-700 font-medium bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
              <ThumbsUp className="w-3.5 h-3.5 text-sky-600" />
              <span>{reportCount} {reportCount === 1 ? 'supporter' : 'supporters'}</span>
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {new Date(createdAt).toLocaleDateString()}
            </span>
          </div>

          {assignedWorker && (
            <div className="flex items-center gap-1.5 text-indigo-700 font-medium bg-indigo-50/60 px-2 py-1 rounded border border-indigo-100">
              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span className="truncate">Assigned: {assignedWorker.name || 'Field Technician'}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-1 flex items-center justify-between gap-2">
          {onSupport && (
            <button
              onClick={() => onSupport(_id)}
              className="flex-1 py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-medium transition flex items-center justify-center gap-1.5 shadow-xs"
            >
              <ThumbsUp className="w-3.5 h-3.5 text-sky-600" />
              <span>Support (+1)</span>
            </button>
          )}

          <Link
            to={`/complaint/${_id}`}
            className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium transition flex items-center justify-center gap-1.5 group/btn shadow-xs"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
