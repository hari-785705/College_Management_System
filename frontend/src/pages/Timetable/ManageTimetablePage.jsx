import React, { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiClock, FiMapPin } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { DAYS_OF_WEEK } from '../../utils/formatters';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';

export default function ManageTimetablePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [slots, setSlots] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [deptFilter, setDeptFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    department: '', year: 2, semester: 3, section: 'A', dayOfWeek: 'Monday',
    startTime: '09:30', endTime: '10:30', subjectCode: '', subjectName: '', faculty: '', classroom: '', sessionType: 'Lecture',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [tRes, dRes, fRes] = await Promise.all([
        api.get('/timetable', { params: deptFilter ? { department: deptFilter } : {} }),
        api.get('/departments'),
        isAdmin ? api.get('/faculty') : Promise.resolve({ data: { data: [] } }),
      ]);
      setSlots(tRes.data.data || []);
      setDepartments(dRes.data.data || []);
      setFaculty(fRes.data.data || []);
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [deptFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/timetable', { ...form, year: Number(form.year), semester: Number(form.semester) });
      toast.success('Timetable slot added without conflicts!');
      setModalOpen(false);
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handleDelete = async (id) => {
    try { await api.delete(`/timetable/${id}`); toast.success('Slot removed.'); loadData(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">
            {isAdmin ? 'Timetable Management' : 'Weekly Timetable'}
          </h2>
          <p className="text-sm text-slate-500">Monday–Saturday schedule with automatic faculty & classroom conflict prevention.</p>
        </div>
        <div className="flex gap-3">
          {isAdmin && (
            <>
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="input-field w-48">
                <option value="">All Departments</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.code} — {d.name}</option>)}
              </select>
              <button onClick={() => { setForm((f) => ({ ...f, department: departments[0]?._id || '', faculty: faculty[0]?._id || '' })); setModalOpen(true); }} className="btn-primary"><FiPlus /> Add Slot</button>
            </>
          )}
        </div>
      </div>

      {loading ? <Loader /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {DAYS_OF_WEEK.map((day) => {
            const daySlots = slots.filter((s) => s.dayOfWeek === day);
            return (
              <div key={day} className="glass-card overflow-hidden">
                <div className="px-4 py-3 bg-brand-gradient text-white font-display font-bold text-sm flex justify-between">
                  <span>{day}</span>
                  <span className="text-xs opacity-80">{daySlots.length} class{daySlots.length !== 1 ? 'es' : ''}</span>
                </div>
                <div className="p-4 space-y-3">
                  {daySlots.length === 0 ? <p className="text-xs text-slate-400">No classes scheduled.</p> : daySlots.map((s) => (
                    <div key={s._id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800/80 border border-slate-200/70 dark:border-white/5 relative">
                      {isAdmin && (
                        <button onClick={() => handleDelete(s._id)} className="absolute top-2 right-2 p-1 text-rose-500 hover:bg-rose-50 rounded"><FiTrash2 className="w-3.5 h-3.5" /></button>
                      )}
                      <div className="flex items-center gap-2 mb-1">
                        <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{s.subjectCode}</span>
                        <span className="badge bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">{s.sessionType}</span>
                      </div>
                      <p className="font-bold text-sm text-navy-900 dark:text-white pr-6">{s.subjectName}</p>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-2"><FiClock /> {s.startTime} – {s.endTime} <FiMapPin className="ml-1" /> {s.classroom}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{s.faculty?.fullName} • {s.department?.code}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Timetable Slot">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Department</label><select required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field">{departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}</select></div>
            <div><label className="label-text">Day</label><select value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })} className="input-field">{DAYS_OF_WEEK.map((d) => <option key={d}>{d}</option>)}</select></div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div><label className="label-text">Start (HH:MM)</label><input type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">End (HH:MM)</label><input type="time" required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Classroom *</label><input required value={form.classroom} onChange={(e) => setForm({ ...form, classroom: e.target.value })} className="input-field" placeholder="CSE-101" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Subject Code *</label><input required value={form.subjectCode} onChange={(e) => setForm({ ...form, subjectCode: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Subject Name *</label><input required value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Faculty *</label><select required value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })} className="input-field">{faculty.map((f) => <option key={f._id} value={f._id}>{f.fullName} ({f.department?.code})</option>)}</select></div>
            <div><label className="label-text">Type</label><select value={form.sessionType} onChange={(e) => setForm({ ...form, sessionType: e.target.value })} className="input-field"><option>Lecture</option><option>Lab</option><option>Tutorial</option></select></div>
          </div>
          <button type="submit" className="btn-primary w-full">Schedule Slot (Conflict-Checked)</button>
        </form>
      </Modal>
    </div>
  );
}
