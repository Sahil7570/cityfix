import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import {
  ShieldCheck,
  UserCheck,
  Search,
  Eye,
  Trash2,
  X,
  Loader2
} from 'lucide-react';
import CategoryIcon, { CATEGORY_COLORS } from '../components/CategoryIcon';
import { getImageUrl } from '../utils/imageUrl';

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

  const handleDeleteComplaint = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title || 'this complaint'}"? This action cannot be undone.`)) return;
    try {
      await API.delete(`/complaints/${id}`);
      fetchDashboardData();
    } catch (err) {
      console.error('Failed to delete complaint:', err);
      alert(err.response?.data?.message || 'Failed to delete complaint');
    }
  };

  // Stat Counters
  const totalCount = complaints.length;
  const reportedCount = complaints.filter((c) => c.status === 'Reported').length;
  const inProgressCount = complaints.filter((c) => c.status === 'In Progress' || c.status === 'Assigned').length;
  const completedCount = complaints.filter((c) => c.status === 'Completed' || c.status === 'Closed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-xl shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-sky-50 text-sky-800 text-xs font-semibold border border-sky-100">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
            <span>Municipal Dispatch Operations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Public Works Console</h1>
          <p className="text-slate-500 text-xs sm:text-sm max-w-xl">
            Review incoming citizen reports, dispatch field technician crews, and verify completed repair evidence.
          </p>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Total Reports</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalCount}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-red-700">Open / Pending</span>
          <p className="text-2xl font-bold text-red-700 mt-1">{reportedCount}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-amber-700">In Progress</span>
          <p className="text-2xl font-bold text-amber-700 mt-1">{inProgressCount}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-emerald-700">Resolved / Closed</span>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{completedCount}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs col-span-2 sm:col-span-1">
          <span className="text-xs font-medium text-slate-600">Active Field Workers</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{workers.length}</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or street..."
            className="w-full pl-9 pr-3.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-700">
            <span className="text-slate-400 text-[11px]">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-medium text-slate-800 focus:outline-none"
            >
              <option value="All">All Categories</option>
              <option value="Potholes">Potholes</option>
              <option value="Broken roads">Broken roads</option>
              <option value="Non-working street lights">Street Lights</option>
              <option value="Garbage dumps">Garbage dumps</option>
              <option value="Water leakage">Water leakage</option>
              <option value="Open manholes">Open manholes</option>
              <option value="Broken traffic signals">Traffic signals</option>
              <option value="Park damage">Park damage</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-700">
            <span className="text-slate-400 text-[11px]">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-medium text-slate-800 focus:outline-none"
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

      {/* Complaints Operational Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500 text-sm font-medium">Loading municipal complaints table...</div>
        ) : complaints.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs font-medium">
            No complaints matching the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
                  <th className="py-3 px-4">Report Details</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Location</th>
                  <th className="py-3 px-3">Support</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Assigned Crew</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {c.image ? (
                          <img
                            src={getImageUrl(c.image)}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              if (e.currentTarget.nextElementSibling) {
                                e.currentTarget.nextElementSibling.style.display = 'flex';
                              }
                            }}
                            className="w-10 h-10 rounded-md object-cover border border-slate-200 flex-shrink-0"
                          />
                        ) : null}
                        <div
                          style={{ display: c.image ? 'none' : 'flex' }}
                          className="w-10 h-10 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0"
                        >
                          <CategoryIcon category={c.category} className="w-4 h-4 text-slate-400" />
                        </div>
                        <div>
                          <Link to={`/complaint/${c._id}`} className="font-semibold text-slate-900 text-xs hover:text-sky-700 transition line-clamp-1">
                            {c.title}
                          </Link>
                          <p className="text-slate-500 text-[11px] line-clamp-1">{c.description}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-md border text-[11px] font-medium ${CATEGORY_COLORS[c.category] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                        {c.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 font-medium text-slate-600 max-w-xs truncate">
                      {c.address || `${c.latitude.toFixed(3)}, ${c.longitude.toFixed(3)}`}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        👍 {c.reportCount}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-md font-semibold text-[11px] ${
                          c.status === 'Completed' || c.status === 'Closed'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : c.status === 'In Progress' || c.status === 'Assigned'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                      {c.assignedWorker ? (
                        <div className="flex items-center gap-1.5 text-indigo-700 font-medium">
                          <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{c.assignedWorker.name}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <Link
                        to={`/complaint/${c._id}`}
                        className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-md font-medium text-xs transition inline-flex items-center gap-1 shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </Link>

                      {c.status !== 'Closed' && (
                        <button
                          onClick={() => handleOpenAssignModal(c)}
                          className="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-md font-medium text-xs shadow-2xs transition"
                        >
                          {c.assignedWorker ? 'Reassign' : 'Assign Worker'}
                        </button>
                      )}

                      {c.status === 'Completed' && (
                        <button
                          onClick={() => handleCloseComplaint(c._id)}
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-md font-medium text-xs shadow-2xs transition"
                        >
                          Close Issue
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteComplaint(c._id, c.title)}
                        className="px-2.5 py-1 bg-white hover:bg-red-50 text-red-700 border border-red-200 rounded-md font-medium text-xs shadow-2xs transition inline-flex items-center gap-1"
                        title="Delete Issue"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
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
        <div className="fixed inset-0 z-[1000] overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs flex items-center justify-center">
          <div className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Assign Field Repair Crew</h3>
              <button
                onClick={() => setAssignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] font-semibold text-slate-500 uppercase">{selectedComplaint.category}</span>
              <h4 className="font-semibold text-slate-900 text-xs">{selectedComplaint.title}</h4>
              <p className="text-[11px] text-slate-500">{selectedComplaint.address}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Technician / Maintenance Team
              </label>
              <select
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none"
              >
                {workers.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.name} ({w.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="flex-1 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium text-xs rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionSubmitting}
                onClick={handleAssignWorker}
                className="flex-1 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg shadow-xs transition flex items-center justify-center gap-1.5"
              >
                {actionSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Assigning...</span>
                  </>
                ) : (
                  <span>Confirm Dispatch</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
