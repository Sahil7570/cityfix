import React from 'react';
import { Building2, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-white">City<span className="text-brand-500">Fix</span></span>
              <p className="text-xs text-slate-500">Smart City Issue Reporting & Resolution System</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-400">
            <span>🔴 Reported</span>
            <span>🟡 In Progress</span>
            <span>🟢 Completed</span>
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-1">
            <span>Built for Smart Governance & Citizen Collaboration</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
