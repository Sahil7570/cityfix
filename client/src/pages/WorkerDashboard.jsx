import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Camera,
  MapPin,
  ThumbsUp,
  Eye,
  X,
  Loader2
} from 'lucide-react';
import CategoryIcon, { CATEGORY_COLORS } from '../components/CategoryIcon';
import { getImageUrl } from '../utils/imageUrl';

export default function WorkerDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Update Task Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [status, setStatus] = useState('In Progress');
  const [remarks, setRemarks] = useState('');
  const [completionImageFile, setCompletionImageFile] = useState(null);
  const [completionPreview, setCompletionPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAssignedTasks();
  }, []);

  const fetchAssignedTasks = async () => {
    try {
      const res = await API.get('/complaints', {
        params: { assignedToMe: 'true' }
      });
      setTasks(res.data);
    } catch (err) {
      console.error('Error loading worker tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenUpdateModal = (task) => {
    setSelectedTask(task);
    setStatus(task.status === 'Assigned' ? 'In Progress' : task.status);
    setRemarks(task.remarks || '');
    setCompletionPreview(task.completionImage || null);
    setCompletionImageFile(null);
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCompletionImageFile(file);
      setCompletionPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmitProgress = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;

    setSubmitting(true);
    const formData = new FormData();
    formData.append('status', status);
    formData.append('remarks', remarks);

    if (completionImageFile) {
      formData.append('completionImage', completionImageFile);
    }

    try {
      await API.put(`/complaints/${selectedTask._id}/progress`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setModalOpen(false);
      fetchAssignedTasks();
    } catch (err) {
      console.error('Failed to update progress:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const pendingCount = tasks.filter(t => t.status !== 'Completed' && t.status !== 'Closed').length;
  const completedCount = tasks.filter(t => t.status === 'Completed' || t.status === 'Closed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Worker Banner */}
      <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-xl shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-indigo-50 text-indigo-800 text-xs font-semibold border border-indigo-100">
            <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
            <span>Field Maintenance Queue</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Assigned Work Orders
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm max-w-xl">
            Logged in as <strong>{user?.name || 'Field Technician'}</strong>. Update repair progress, attach completion photos, and mark tasks resolved.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg text-center">
            <p className="text-lg font-bold text-amber-800">{pendingCount}</p>
            <p className="text-[10px] font-medium text-amber-700 uppercase">Pending Tasks</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg text-center">
            <p className="text-lg font-bold text-emerald-800">{completedCount}</p>
            <p className="text-[10px] font-medium text-emerald-700 uppercase">Completed</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-500 text-sm font-medium">Loading assigned tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="font-semibold text-slate-900 text-base">No Assigned Tasks</h3>
          <p className="text-slate-500 text-xs max-w-sm mx-auto">
            You currently have zero pending repair tasks assigned by the municipal committee.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => (
            <div key={task._id} className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4 flex flex-col justify-between hover:shadow-md transition">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md border flex items-center gap-1 ${CATEGORY_COLORS[task.category] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                    <CategoryIcon category={task.category} className="w-3 h-3" />
                    <span>{task.category}</span>
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                      task.status === 'Completed' || task.status === 'Closed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : task.status === 'In Progress' || task.status === 'Assigned'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>

                {task.image ? (
                  <img
                    src={getImageUrl(task.image)}
                    alt={task.title}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      if (e.currentTarget.nextElementSibling) {
                        e.currentTarget.nextElementSibling.style.display = 'flex';
                      }
                    }}
                    className="w-full h-36 object-cover rounded-lg border border-slate-100"
                  />
                ) : null}
                <div
                  style={{ display: task.image ? 'none' : 'flex' }}
                  className="w-full h-36 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center text-slate-400 text-xs font-medium"
                >
                  No photo attached
                </div>

                <div>
                  <Link to={`/complaint/${task._id}`} className="font-semibold text-slate-900 text-sm hover:text-sky-700 transition line-clamp-1">
                    {task.title}
                  </Link>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">{task.description}</p>
                </div>

                <div className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span className="truncate text-slate-700 font-medium">{task.address}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-500 text-[11px]">
                    <ThumbsUp className="w-3 h-3 text-sky-600" />
                    <span>Reported by {task.reportCount} citizens</span>
                  </div>
                </div>

                {task.remarks && (
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-0.5">
                    <span className="font-semibold text-slate-700 text-[11px]">Worker Remarks:</span>
                    <p className="text-slate-600 italic text-[11px]">"{task.remarks}"</p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <Link
                  to={`/complaint/${task._id}`}
                  className="py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium text-xs rounded-lg transition flex items-center justify-center gap-1 shadow-2xs"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View</span>
                </Link>
                <button
                  onClick={() => handleOpenUpdateModal(task)}
                  className="flex-1 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg shadow-xs transition flex items-center justify-center gap-1.5"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Update Progress</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Progress Update Modal */}
      {modalOpen && selectedTask && (
        <div className="fixed inset-0 z-[1000] overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs flex items-center justify-center">
          <div className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Update Task Progress</h3>
                <p className="text-xs text-slate-500">Record field actions & upload repair proof</p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitProgress} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none"
                >
                  <option value="In Progress">In Progress (Work in progress)</option>
                  <option value="Completed">Completed (Repairs finished)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Worker Remarks / Field Notes
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Describe repair actions taken (e.g., Asphalt resurfaced, bulb replaced, valve sealed)..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:ring-2 focus:ring-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Repair Completion Proof Photo
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-3.5 text-center hover:border-slate-400 transition cursor-pointer bg-slate-50 relative">
                  <input
                    type="file"
                    accept="image/*"
                    onClick={(e) => { e.target.value = null; }}
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {completionPreview ? (
                    <div>
                      <img src={getImageUrl(completionPreview)} alt="Completion Proof" className="w-full h-32 object-cover rounded-md" />
                      <p className="text-xs text-sky-700 font-medium mt-1.5">Click to replace photo</p>
                    </div>
                  ) : (
                    <div className="py-3 space-y-1">
                      <Camera className="w-5 h-5 text-slate-500 mx-auto" />
                      <p className="text-xs font-semibold text-slate-700">Upload completion photo</p>
                      <p className="text-[11px] text-slate-400">Shows finished municipal repair</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg shadow-xs transition flex items-center justify-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Task Update</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
