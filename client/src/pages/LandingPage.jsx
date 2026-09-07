import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import InteractiveMap from '../components/InteractiveMap';
import ComplaintCard from '../components/ComplaintCard';
import {
  Plus,
  MapPin,
  CheckCircle2,
  Users,
  ShieldCheck,
  ArrowRight,
  Filter,
  Building2,
  Clock,
  Camera,
  Search,
  Check
} from 'lucide-react';

export default function LandingPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchComplaints();
  }, [selectedCategory, selectedStatus]);

  const fetchComplaints = async () => {
    try {
      const res = await API.get('/complaints', {
        params: { category: selectedCategory, status: selectedStatus }
      });
      setComplaints(res.data);
    } catch (err) {
      console.error('Error fetching complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSupport = async (id) => {
    try {
      await API.put(`/complaints/${id}/support`);
      fetchComplaints();
    } catch (err) {
      console.error('Failed to support complaint:', err);
    }
  };

  const categories = [
    'All',
    'Potholes',
    'Broken roads',
    'Non-working street lights',
    'Garbage dumps',
    'Water leakage',
    'Open manholes',
    'Broken traffic signals',
    'Park damage'
  ];

  const totalReported = complaints.length;
  const inProgress = complaints.filter(c => c.status === 'In Progress' || c.status === 'Assigned').length;
  const completed = complaints.filter(c => c.status === 'Completed' || c.status === 'Closed').length;

  const filteredComplaints = complaints.filter(c => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (c.title && c.title.toLowerCase().includes(q)) ||
      (c.description && c.description.toLowerCase().includes(q)) ||
      (c.address && c.address.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-12 pb-16">
      {/* Civic Hero Section */}
      <section className="bg-white border-b border-slate-200 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 text-xs font-medium">
                <Building2 className="w-3.5 h-3.5 text-slate-600" />
                <span>Municipal Civic Infrastructure Network</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                  Report neighborhood issues. <br />
                  <span className="text-sky-700">Track verified repairs.</span>
                </h1>
                <p className="text-base text-slate-600 max-w-xl leading-relaxed">
                  CityFix connects residents directly with municipal committees and local field repair crews to resolve potholes, streetlights, leaks, and waste problems on an open map.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/report"
                  className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg shadow-xs transition flex items-center gap-2 text-sm"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Report an Issue</span>
                </Link>

                <Link
                  to="/map"
                  className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg font-semibold transition flex items-center gap-2 text-sm shadow-xs"
                >
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <span>View Live City Map</span>
                </Link>
              </div>

              {/* Metrics Summary Strip */}
              <div className="pt-6 grid grid-cols-3 gap-3 border-t border-slate-200 max-w-lg">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-2xl font-bold text-slate-900">{totalReported}</p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Total Reports</p>
                </div>
                <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200/80">
                  <p className="text-2xl font-bold text-amber-800">{inProgress}</p>
                  <p className="text-xs text-amber-700 font-medium mt-0.5">In Progress</p>
                </div>
                <div className="p-3 bg-emerald-50/60 rounded-lg border border-emerald-200/80">
                  <p className="text-2xl font-bold text-emerald-800">{completed}</p>
                  <p className="text-xs text-emerald-700 font-medium mt-0.5">Resolved</p>
                </div>
              </div>
            </div>

            {/* Right Map Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    <span className="text-xs font-semibold text-slate-800">Live Infrastructure Map</span>
                  </div>
                  <Link to="/map" className="text-[11px] font-medium text-sky-700 hover:underline">
                    Expand Full Map →
                  </Link>
                </div>
                <InteractiveMap complaints={complaints} height="360px" showSearch={false} />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Main Content Feed with Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Recent Community Reports</h2>
            <p className="text-xs text-slate-500 mt-0.5">Explore active issues reported by citizens in your area</p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search issues or streets..."
                className="pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600 w-44 sm:w-56"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 shadow-2xs">
              <span className="text-slate-400 text-[11px]">Category:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent border-none focus:outline-none text-slate-900 font-medium cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 shadow-2xs">
              <span className="text-slate-400 text-[11px]">Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-transparent border-none focus:outline-none text-slate-900 font-medium cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Reported">Reported</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Complaints Grid */}
        {loading ? (
          <div className="py-16 text-center text-slate-500 font-medium text-sm">
            Loading municipal complaints feed...
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
            <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-semibold text-slate-900 text-base">No Reports Found</h3>
            <p className="text-slate-500 text-xs max-w-sm mx-auto">
              There are currently no complaints matching your selected category and status filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredComplaints.map((c) => (
              <ComplaintCard key={c._id} complaint={c} onSupport={handleSupport} />
            ))}
          </div>
        )}
      </section>

      {/* 4-Step Resolution Pipeline Section */}
      <section className="bg-slate-50 border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl font-bold text-slate-900">How Civic Issue Resolution Works</h2>
            <p className="text-slate-500 text-xs sm:text-sm">A transparent workflow from initial report to verified completion</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 font-bold text-sm flex items-center justify-center border border-sky-100">
                1
              </div>
              <h3 className="font-semibold text-sm text-slate-900">Photo & Location Report</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Residents upload a photo and mark the precise street location on the map.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 font-bold text-sm flex items-center justify-center border border-sky-100">
                2
              </div>
              <h3 className="font-semibold text-sm text-slate-900">Duplicate Check</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Nearby duplicate reports within 30m are grouped. Citizens upvote existing reports to raise priority.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 font-bold text-sm flex items-center justify-center border border-sky-100">
                3
              </div>
              <h3 className="font-semibold text-sm text-slate-900">Municipal Assignment</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Municipal officers review the report and dispatch specialized field technician teams.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 font-bold text-sm flex items-center justify-center border border-sky-100">
                4
              </div>
              <h3 className="font-semibold text-sm text-slate-900">Verified Photo Proof</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Technicians upload repair completion photos before issues are officially closed.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
