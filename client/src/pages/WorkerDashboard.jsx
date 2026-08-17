import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Camera,
  Upload,
  MessageSquare,
  MapPin,
  ThumbsUp,
  AlertCircle,
  Eye
} from 'lucide-react';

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Worker Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-blue-950 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold">
            <Briefcase className="w-4 h-4 text-blue-400" />
            Field Maintenance & Repair Portal
          </div>
          <h1 className="text-3xl font-extrabold">Assigned Work Queue</h1>
          <p className="text-slate-300 text-sm max-w-xl">
            Logged in as <strong>{user?.name || 'Worker'}</strong>. Update repair progress, upload completion photos, and mark tasks finished.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading assigned tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-xl font-bold text-slate-900">No Pending Tasks</h3>
          <p className="text-slate-500 text-sm">You currently have zero assigned repair tasks from the Municipal Committee.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => (
            <div key={task._id} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 uppercase">
                    {task.category}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      task.status === 'Completed' || task.status === 'Closed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : task.status === 'In Progress'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>

                {task.image && (
                  <img src={task.image} alt={task.title} className="w-full h-40 object-cover rounded-2xl border border-slate-100" />
                )}

                <Link to={`/complaint/${task._id}`} className="font-extrabold text-slate-900 text-base hover:text-blue-600 transition block">
                  {task.title}
                </Link>
                <p className="text-xs text-slate-600 line-clamp-2">{task.description}</p>

                <div className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate font-medium">{task.address}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <ThumbsUp className="w-3.5 h-3.5 text-brand-600" />
                    <span>Reported by {task.reportCount} citizens</span>
                  </div>
                </div>

                {task.remarks && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <span className="font-bold text-slate-700">Worker Remarks:</span>
                    <p className="text-slate-600 italic">"{task.remarks}"</p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/complaint/${task._id}`}
                  className="py-3 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1"
                >
                  <Eye className="w-4 h-4" />
                  <span>View</span>
                </Link>
                <button
                  onClick={() => handleOpenUpdateModal(task)}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  Update Progress
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Progress Modal */}
      {modalOpen && selectedTask && (
        <div className="fixed inset-0 z-[1000] overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm sm:p-6">
          <div className="mx-auto my-4 w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:my-8 max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <div className="text-center space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900">Update Task Status</h3>
              <p className="text-xs text-slate-500">Upload completion photo proof & progress remarks</p>
            </div>

            <form onSubmit={handleSubmitProgress} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Worker Remarks / Field Notes</label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Describe repair actions taken e.g. Asphalt laid, relay replaced..."
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Upload Repair Completion Photo</label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:border-blue-500 transition cursor-pointer bg-slate-50 relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {completionPreview ? (
                    <div>
                      <img src={completionPreview} alt="Completion Proof" className="w-full h-36 object-cover rounded-xl" />
                      <p className="text-xs text-blue-600 font-bold mt-2">Click to replace photo</p>
                    </div>
                  ) : (
                    <div className="py-3 space-y-1">
                      <Camera className="w-6 h-6 text-blue-600 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">Click to upload completion photo</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition"
                >
                  {submitting ? 'Saving Progress...' : 'Save & Update Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
