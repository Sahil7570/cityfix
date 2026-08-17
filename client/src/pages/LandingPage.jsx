import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import InteractiveMap from '../components/InteractiveMap';
import ComplaintCard from '../components/ComplaintCard';
import {
  PlusCircle,
  MapPin,
  CheckCircle2,
  Users,
  ShieldCheck,
  Zap,
  ArrowRight,
  Filter,
  Sparkles,
  Building2,
  Clock,
  Layers
} from 'lucide-react';

export default function LandingPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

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
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;
  const completed = complaints.filter(c => c.status === 'Completed' || c.status === 'Closed').length;

  return (
    <div className="space-y-16 pb-16">
      {/* High-Impact Hero Section with Smart City Background Image */}
      <section className="relative overflow-hidden bg-slate-950 text-white min-h-[580px] flex items-center border-b border-slate-800">
        {/* Background Image Container */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40 scale-105 transition-transform duration-1000"
          style={{ backgroundImage: `url('/images/hero_city_bg.jpg')` }}
        ></div>

        {/* Hero Overlay Masks */}
        <div className="absolute inset-0 hero-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/80"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-7 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold tracking-wide backdrop-blur-md">
                <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span>Next-Gen Smart Governance Infrastructure</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">
                Report City Issues. <br />
                <span className="gradient-text-brand">
                  Track Fixes Instantly.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl font-medium leading-relaxed">
                CityFix directly connects citizens with municipal officers and specialized repair teams to fix potholes, streetlight outages, garbage overflows, and water leaks cleanly on one centralized interactive map.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/report"
                  className="px-7 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2.5 text-base"
                >
                  <PlusCircle className="w-5 h-5 text-slate-950 stroke-[2.5]" />
                  <span>Report Civic Issue</span>
                </Link>

                <Link
                  to="/map"
                  className="px-7 py-4 bg-white/10 hover:bg-white/15 text-white border border-white/20 rounded-2xl font-extrabold backdrop-blur-md hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2.5 text-base"
                >
                  <MapPin className="w-5 h-5 text-emerald-400" />
                  <span>Explore Live Map</span>
                </Link>
              </div>

              {/* Floating Glass Stats Counter Bar */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-white/10 max-w-xl">
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                  <p className="text-2xl sm:text-3xl font-black text-white">{totalReported}</p>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Total Reports</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                  <p className="text-2xl sm:text-3xl font-black text-amber-400">{inProgress}</p>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">In Repair</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                  <p className="text-2xl sm:text-3xl font-black text-emerald-400">{completed}</p>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Resolved</p>
                </div>
              </div>
            </div>

            {/* Right Interactive Preview Map Column */}
            <div className="lg:col-span-5 relative">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-3xl blur-xl opacity-30 animate-pulse"></div>
              <div className="relative bg-slate-900/90 p-2.5 rounded-3xl border border-white/15 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                    <span className="text-xs font-extrabold text-white">Live City Infrastructure Map</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white/10 px-2 py-0.5 rounded-full">
                    GPS Sector Active
                  </span>
                </div>
                <InteractiveMap complaints={complaints} height="420px" />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Main Content Feed with Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Real-Time Community Feed</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">Recent Civic Complaints</h2>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm">
              <Filter className="w-4 h-4 text-brand-600" />
              <span>Category:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent border-none focus:outline-none text-slate-900 font-extrabold cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm">
              <span>Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-transparent border-none focus:outline-none text-slate-900 font-extrabold cursor-pointer"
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
          <div className="py-16 text-center text-slate-500 font-semibold">Loading city infrastructure complaints...</div>
        ) : complaints.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-sm space-y-3">
            <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-extrabold text-slate-900 text-xl">No Complaints Found</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">There are zero active reports matching your selected filter criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {complaints.map((c) => (
              <ComplaintCard key={c._id} complaint={c} onSupport={handleSupport} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-950 text-white py-20 border-t border-slate-800 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 relative z-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Streamlined Governance</span>
            <h2 className="text-3xl sm:text-4xl font-black">4-Step Automated Resolution Pipeline</h2>
            <p className="text-slate-400 text-sm">How CityFix turns citizen photo reports into verified municipal fixes</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass-card-dark p-6 rounded-3xl space-y-4 hover:-translate-y-1 transition duration-300">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 font-black text-xl flex items-center justify-center border border-emerald-500/30">
                1
              </div>
              <h3 className="font-extrabold text-lg text-white">Snap & Geo-Detect</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Upload a photo of the defect. The app automatically detects your exact GPS coordinates and reverse-geocodes your address.
              </p>
            </div>

            <div className="glass-card-dark p-6 rounded-3xl space-y-4 hover:-translate-y-1 transition duration-300">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 font-black text-xl flex items-center justify-center border border-emerald-500/30">
                2
              </div>
              <h3 className="font-extrabold text-lg text-white">Smart Duplicate Check</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                The engine scans a 30m radius. If a duplicate exists, citizens support the report to boost municipal priority without cluttering the map.
              </p>
            </div>

            <div className="glass-card-dark p-6 rounded-3xl space-y-4 hover:-translate-y-1 transition duration-300">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 font-black text-xl flex items-center justify-center border border-emerald-500/30">
                3
              </div>
              <h3 className="font-extrabold text-lg text-white">Municipal Dispatch</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Municipal officers review incoming reports on their dashboard and assign dedicated field maintenance crews.
              </p>
            </div>

            <div className="glass-card-dark p-6 rounded-3xl space-y-4 hover:-translate-y-1 transition duration-300">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 font-black text-xl flex items-center justify-center border border-emerald-500/30">
                4
              </div>
              <h3 className="font-extrabold text-lg text-white">Photo Proof & Closure</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Workers upload completion photos upon repair. Officers verify the repair proof and mark the issue Closed.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
