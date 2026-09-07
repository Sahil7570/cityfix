import React from 'react';
import { Building2, ShieldCheck, MapPin, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800 text-xs">
          
          {/* Brand & Purpose */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-white">City<span className="text-sky-400">Fix</span></span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              CityFix is an open municipal civic infrastructure platform that allows residents to report local road, water, electricity, and waste issues directly to local administrative teams.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider">Navigation</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/" className="hover:text-white transition">Home Feed</Link></li>
              <li><Link to="/map" className="hover:text-white transition">Live City Map</Link></li>
              <li><Link to="/report" className="hover:text-white transition">Report an Issue</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Citizen & Officer Login</Link></li>
            </ul>
          </div>

          {/* Status Color Guide */}
          <div className="space-y-2.5">
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider">Status Definitions</h4>
            <ul className="space-y-2 text-slate-400">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                <span><strong>Reported:</strong> Logged & pending review</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span><strong>In Progress:</strong> Worker team dispatched</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span><strong>Resolved:</strong> Verified with photo proof</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CityFix Civic Technology. Built for public service and community improvement.</p>
          <div className="flex items-center gap-4">
            <span>Public Accessibility</span>
            <span>•</span>
            <span>Data Transparency</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
