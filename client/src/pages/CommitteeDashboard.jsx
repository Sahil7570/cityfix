import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import {
  ShieldCheck,
  AlertCircle,
  Clock,
  CheckCircle2,
  Users,
  Filter,
  UserCheck,
  Search,
  CheckSquare,
  Lock,
  MapPin,
  Calendar,
  Eye
} from 'lucide-react';

export default function CommitteeDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Assign Worker Modal
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [statusFilter, categoryFilter, search]);

  const fetchDashboardData = async () => {
    try {
      const [compRes, workRes] = await Promise.all([
        API.get('/complaints', {
          params: { status: statusFilter, category: categoryFilter, search }
        }),
        API.get('/auth/workers')
      ]);

      setComplaints(compRes.data);
      setWorkers(workRes.data);
    } catch (err) {
      console.error('Error loading committee dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAssignModal = (complaint) => {
    setSelectedComplaint(complaint);
    setSelectedWorkerId(complaint.assignedWorker?._id || (workers[0]?._id || ''));
    setAssignModalOpen(true);
  };

  const handleAssignWorker = async () => {
    if (!selectedComplaint || !selectedWorkerId) return;
    setActionSubmitting(true);
    try {
      await API.put(`/complaints/${selectedComplaint._id}/assign`, {
        workerId: selectedWorkerId
      });
      setAssignModalOpen(false);
      fetchDashboardData();
    } catch (err) {
      console.error('Failed to assign worker:', err);
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleCloseComplaint = async (id) => {
    if (!window.confirm('Are you sure you want to mark this complaint as CLOSED?')) return;
    try {
      await API.put(`/complaints/${id}/close`);
      fetchDashboardData();
    } catch (err) {
      console.error('Failed to close complaint:', err);
    }
  };

  // Stat Counters
  const totalCount = complaints.length;
  const reportedCount = complaints.filter((c) => c.status === 'Reported').length;
  const inProgressCount = complaints.filter((c) => c.status === 'In Progress' || c.status === 'Assigned').length;
  const completedCount = complaints.filter((c) => c.status === 'Completed' || c.status === 'Closed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Municipal Committee Control Center
          </div>
          <h1 className="text-3xl font-extrabold">Public Infrastructure Operations</h1>
          <p className="text-slate-300 text-sm max-w-xl">
            Review incoming citizen reports, assign specialized field workers, and approve completed repair proofs.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Total Complaints</span>
          <p className="text-3xl font-extrabold text-slate-900">{totalCount}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-red-600 uppercase">Open / Reported</span>
          <p className="text-3xl font-extrabold text-red-600">{reportedCount}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-amber-600 uppercase">In Progress</span>
          <p className="text-3xl font-extrabold text-amber-600">{inProgressCount}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-emerald-600 uppercase">Completed / Closed</span>
          <p className="text-3xl font-extrabold text-emerald-600">{completedCount}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-blue-600 uppercase">Active Workers</span>
          <p className="text-3xl font-extrabold text-blue-600">{workers.length}</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or address..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Filter className="w-4 h-4 text-slate-400" />
            <span>Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-slate-900 focus:outline-none"
            >
              <option value="All">All Categories</option>
              <option value="Potholes">Potholes</option>
              <option value="Broken roads">Broken roads</option>
              <option value="Non-working street lights">Street Lights</option>
              <option value="Garbage dumps">Garbage dumps</option>
              <option value="Water leakage">Water leakage</option>
              <option value="Open manholes">Open manholes</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-slate-900 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Reported">Reported</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-slate-500">Loading complaints table...</div>
        ) : complaints.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No complaints matching your criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500 tracking-wider">
                  <th className="py-4 px-6">Complaint Detail</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Location</th>
                  <th className="py-4 px-4">Reports</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4">Assigned Worker</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {c.image && (
                          <img src={c.image} alt="" className="w-12 h-12 rounded-xl object-cover border border-slate-200 flex-shrink-0" />
                        )}
                        <div>
                          <Link to={`/complaint/${c._id}`} className="font-bold text-slate-900 text-sm line-clamp-1 hover:text-emerald-600 transition">
                            {c.title}
                          </Link>
                          <p className="text-slate-500 text-[11px] line-clamp-1">{c.description}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 font-semibold text-slate-700">
                        {c.category}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-medium text-slate-600 max-w-xs truncate">
                      {c.address || `${c.latitude.toFixed(3)}, ${c.longitude.toFixed(3)}`}
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-slate-900 bg-brand-50 text-brand-700 px-2 py-1 rounded-lg">
                        👍 {c.reportCount}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                          c.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.status === 'Closed'
                            ? 'bg-slate-200 text-slate-700'
                            : c.status === 'In Progress'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-medium text-slate-800">
                      {c.assignedWorker ? (
                        <div className="flex items-center gap-1.5 text-blue-700 font-semibold">
                          <UserCheck className="w-4 h-4" />
                          <span>{c.assignedWorker.name}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-right space-x-2">
                      <Link
                        to={`/complaint/${c._id}`}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-xs shadow-sm transition inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </Link>

                      {c.status !== 'Closed' && (
                        <button
                          onClick={() => handleOpenAssignModal(c)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-sm transition"
                        >
                          {c.assignedWorker ? 'Reassign' : 'Assign Worker'}
                        </button>
                      )}

                      {c.status === 'Completed' && (
                        <button
                          onClick={() => handleCloseComplaint(c._id)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-xs shadow-sm transition"
                        >
                          Close Issue
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assign Worker Modal */}
      {assignModalOpen && selectedComplaint && (
        <div className="fixed inset-0 z-[1000] overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm sm:p-6">
          <div className="mx-auto my-4 w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:my-8 max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <div className="text-center space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900">Assign Field Repair Team</h3>
              <p className="text-xs text-slate-500">Select a worker or maintenance crew to repair this complaint</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-brand-700 uppercase">{selectedComplaint.category}</span>
              <h4 className="font-bold text-slate-900 text-sm">{selectedComplaint.title}</h4>
              <p className="text-xs text-slate-500">{selectedComplaint.address}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Select Worker / Crew</label>
              <select
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {workers.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.name} ({w.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionSubmitting}
                onClick={handleAssignWorker}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                {actionSubmitting ? 'Assigning...' : 'Confirm Assignment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
