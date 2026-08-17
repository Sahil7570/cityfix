import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import ComplaintCard from '../components/ComplaintCard';
import InteractiveMap from '../components/InteractiveMap';
import { PlusCircle, ListFilter, CheckCircle, Clock, AlertCircle, LayoutGrid, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [viewMode, setViewMode] = useState('map');

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const fetchMyComplaints = async () => {
    try {
      const res = await API.get('/complaints');
      // Show all complaints, prioritizing ones created by user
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-brand-950 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-400">Citizen Portal</span>
          <h1 className="text-3xl font-extrabold">Welcome back, {user?.name || 'Citizen'}!</h1>
          <p className="text-slate-300 text-sm max-w-xl">
            Track reported issues, support community civic petitions, and stay informed on repair updates.
          </p>
        </div>

        <Link
          to="/report"
          className="px-6 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-extrabold rounded-2xl shadow-lg shadow-brand-600/30 transition flex items-center gap-2 flex-shrink-0"
        >
          <PlusCircle className="w-5 h-5" />
          Report New Issue
        </Link>
      </div>

      {/* Filter Tabs & View Toggle */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-200 pb-4">
        <h2 className="text-xl font-extrabold text-slate-900">Community Complaint Feed</h2>

        <div className="flex items-center gap-3 flex-wrap">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'map' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              Live Map
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'grid' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Grid Feed
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {['All', 'Reported', 'In Progress', 'Completed', 'Closed'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  filter === tab
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading complaints...</div>
      ) : filteredList.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <p className="text-slate-500 text-sm">No complaints found matching this status filter.</p>
        </div>
      ) : viewMode === 'map' ? (
        <div className="bg-white p-3 rounded-3xl border border-slate-200 shadow-sm">
          <InteractiveMap complaints={filteredList} height="520px" />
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
