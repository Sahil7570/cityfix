import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import ComplaintCard from '../components/ComplaintCard';
import InteractiveMap from '../components/InteractiveMap';
import { Plus, ListFilter, CheckCircle2, Clock, AlertCircle, LayoutGrid, MapPin, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const fetchMyComplaints = async () => {
    try {
      const res = await API.get('/complaints');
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
      fetchMyComplaints();
    } catch (err) {
      console.error('Support error:', err);
    }
  };

  const filteredList = complaints.filter(c => {
    if (filter === 'All') return true;
    return c.status === filter;
  });

  const reportedCount = complaints.filter(c => c.status === 'Reported').length;
  const inProgressCount = complaints.filter(c => c.status === 'In Progress' || c.status === 'Assigned').length;
  const resolvedCount = complaints.filter(c => c.status === 'Completed' || c.status === 'Closed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-xl shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-sky-50 border border-sky-100 text-sky-800 text-xs font-semibold">
            <FileText className="w-3.5 h-3.5 text-sky-600" />
            <span>Citizen Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user?.name || 'Citizen'}
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm max-w-xl">
            Track reported infrastructure defects, upvote community petitions, and view verified repair updates.
          </p>
        </div>

        <Link
          to="/report"
          className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-medium text-xs rounded-lg shadow-xs transition flex items-center gap-1.5 flex-shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Report New Issue</span>
        </Link>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Active Reports Logged</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{complaints.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-amber-700">Currently in Repair</span>
          <p className="text-2xl font-bold text-amber-800 mt-1">{inProgressCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-emerald-700">Verified & Resolved</span>
          <p className="text-2xl font-bold text-emerald-800 mt-1">{resolvedCount}</p>
        </div>
      </div>

      {/* Filter Tabs & View Toggle */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <h2 className="text-lg font-bold text-slate-900">Community Reports</h2>

        <div className="flex items-center gap-3 flex-wrap w-full sm:w-auto justify-between sm:justify-end">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {['All', 'Reported', 'In Progress', 'Completed', 'Closed'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  filter === tab
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition flex items-center gap-1.5 ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition flex items-center gap-1.5 ${
                viewMode === 'map' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-500 text-sm font-medium">Loading complaints...</div>
      ) : filteredList.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
          <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-semibold text-slate-900 text-base">No Reports Found</h3>
          <p className="text-slate-500 text-xs max-w-sm mx-auto">
            There are no complaints matching the selected filter.
          </p>
        </div>
      ) : viewMode === 'map' ? (
        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs">
          <InteractiveMap complaints={filteredList} height="560px" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredList.map((c) => (
            <ComplaintCard key={c._id} complaint={c} onSupport={handleSupport} />
          ))}
        </div>
      )}
    </div>
  );
}
