import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ThumbsUp, Calendar, UserCheck, ArrowRight } from 'lucide-react';
import CategoryIcon from './CategoryIcon';

export default function ComplaintCard({ complaint, onSupport = null }) {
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

  const statusColors = {
    Reported: 'bg-rose-500/10 text-rose-700 border-rose-200/80',
    Assigned: 'bg-orange-500/10 text-orange-700 border-orange-200/80',
    'In Progress': 'bg-amber-500/10 text-amber-800 border-amber-200/80',
    Completed: 'bg-emerald-500/10 text-emerald-800 border-emerald-200/80',
    Closed: 'bg-slate-500/10 text-slate-700 border-slate-200/80'
  };

  const severityColors = {
    Critical: 'bg-rose-600 text-white',
    Moderate: 'bg-amber-600 text-white',
    Minor: 'bg-blue-600 text-white'
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden group">
      {/* Card Header Image */}
      <div className="relative h-52 bg-slate-900 overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-500 font-bold text-xs">
            No Photo Uploaded
          </div>
        )}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          <span className="px-3 py-1 text-[11px] font-extrabold rounded-full bg-white/90 backdrop-blur-md text-slate-900 shadow-md border border-white/80 flex items-center gap-1.5">
            <CategoryIcon category={category} className="w-3.5 h-3.5 text-emerald-600" />
            <span>{category}</span>
          </span>
          <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-full shadow-md ${severityColors[severity] || 'bg-slate-700 text-white'}`}>
            {severity}
          </span>
        </div>
        <div className="absolute top-3.5 right-3.5">
          <span
            className={`px-3 py-1 text-[11px] font-black rounded-full border shadow-sm backdrop-blur-md ${
              statusColors[status] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {status}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
        <div>
          <Link to={`/complaint/${_id}`}>
            <h3 className="font-extrabold text-slate-900 text-lg group-hover:text-emerald-600 transition line-clamp-1">
              {title}
            </h3>
          </Link>
          <p className="text-slate-600 text-xs mt-2 leading-relaxed line-clamp-2">{description}</p>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span className="truncate font-semibold text-slate-700">{address || 'Location Coordinates'}</span>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px]">
            <span className="flex items-center gap-1.5 text-slate-800 font-extrabold bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-100">
              <ThumbsUp className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100" />
              <span>{reportCount} Supported</span>
            </span>
            <span className="flex items-center gap-1 text-slate-400 font-semibold">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {new Date(createdAt).toLocaleDateString()}
            </span>
          </div>

          {assignedWorker && (
            <div className="flex items-center gap-1.5 text-blue-700 font-extrabold bg-blue-50 px-2.5 py-1 rounded-xl border border-blue-100">
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
              <span className="truncate">Assigned: {assignedWorker.name || 'Worker'}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex items-center justify-between gap-2.5">
          {onSupport && (
            <button
              onClick={() => onSupport(_id)}
              className="flex-1 py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 border border-emerald-200/60 rounded-2xl text-xs font-black transition-all duration-200 flex items-center justify-center gap-1.5"
            >
              <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Support</span>
            </button>
          )}

          <Link
            to={`/complaint/${_id}`}
            className="flex-1 py-2.5 px-3 bg-slate-950 hover:bg-slate-800 text-white rounded-2xl text-xs font-extrabold transition-all duration-200 shadow-md flex items-center justify-center gap-1.5 group/btn"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
