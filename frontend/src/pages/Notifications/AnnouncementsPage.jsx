import React, { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiCalendar, FiMapPin } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const canCreate = user?.role === 'admin' || user?.role === 'faculty';
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '', message: '', category: 'General', priority: 'Normal',
    targetAudience: ['All'], eventDate: '', location: '', sendEmailBroadcast: false,
  });

  const loadData = async () => {
    setLoading(true);
    try { const { data } = await api.get('/announcements'); setList(data.data || []); }
    catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.eventDate) delete payload.eventDate;
      const { data } = await api.post('/announcements', payload);
      toast.success(data.message);
      setModalOpen(false);
      setForm({ title: '', message: '', category: 'General', priority: 'Normal', targetAudience: ['All'], eventDate: '', location: '', sendEmailBroadcast: false });
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handleDelete = async (id) => {
    try { await api.delete(`/announcements/${id}`); toast.success('Deleted.'); loadData(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Announcements & Events</h2>
          <p className="text-sm text-slate-500">Campus-wide notices, academic alerts, and upcoming event broadcasts.</p>
        </div>
        {canCreate && <button onClick={() => setModalOpen(true)} className="btn-primary"><FiPlus /> New Announcement</button>}
      </div>

      {loading ? <Loader /> : (
        <div className="space-y-4">
          {list.map((a) => (
            <div key={a._id} className="glass-card p-5 border-l-4 border-l-brand-purple">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{a.category}</span>
                    <span className={`badge ${getStatusBadgeClass(a.priority)}`}>{a.priority}</span>
                    <span className="badge bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">For: {(a.targetAudience || ['All']).join(', ')}</span>
                  </div>
                  <h3 className="text-lg font-bold text-navy-900 dark:text-white">{a.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-line">{a.message}</p>
                  <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
                    <span>Posted {formatDate(a.createdAt)}</span>
                    {a.eventDate && <span className="flex items-center gap-1"><FiCalendar /> Event: {formatDate(a.eventDate)}</span>}
                    {a.location && <span className="flex items-center gap-1"><FiMapPin /> {a.location}</span>}
                  </div>
                </div>
                {user?.role === 'admin' && (
                  <button onClick={() => handleDelete(a._id)} className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/20 rounded-lg"><FiTrash2 /></button>
                )}
              </div>
            </div>
          ))}
          {list.length === 0 && <div className="glass-card p-10 text-center text-slate-500">No announcements available.</div>}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Publish Announcement">
        <form onSubmit={handleSave} className="space-y-4">
          <div><label className="label-text">Title *</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" /></div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div><label className="label-text">Category</label><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">{['General', 'Academic', 'Exam', 'Event', 'Fee', 'Holiday', 'Urgent'].map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label-text">Priority</label><select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="input-field"><option>Normal</option><option>Low</option><option>High</option><option>Urgent</option></select></div>
            <div><label className="label-text">Audience</label><select value={form.targetAudience[0]} onChange={(e) => setForm({ ...form, targetAudience: [e.target.value] })} className="input-field"><option value="All">All Users</option><option value="Student">Students</option><option value="Faculty">Faculty</option></select></div>
          </div>
          {form.category === 'Event' && (
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="label-text">Event Date</label><input type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="input-field" /></div>
              <div><label className="label-text">Location</label><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" /></div>
            </div>
          )}
          <div><label className="label-text">Message *</label><textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field" /></div>
          {user?.role === 'admin' && (
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={form.sendEmailBroadcast} onChange={(e) => setForm({ ...form, sendEmailBroadcast: e.target.checked })} />
              Also dispatch in-app + SMTP email notifications to selected audience
            </label>
          )}
          <button type="submit" className="btn-primary w-full">Publish Announcement</button>
        </form>
      </Modal>
    </div>
  );
}
