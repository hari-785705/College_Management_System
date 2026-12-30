import React, { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { formatINR } from '../../utils/formatters';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';

const emptyCourse = {
  code: '', name: '', degree: 'B.Tech', department: '', duration: '4 Years',
  eligibility: '10+2 with Physics, Chemistry & Mathematics (min. 60%)',
  description: '', totalSeats: 60, availableSeats: 60, semesterFee: 55000,
};

export default function ManageCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyCourse);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cRes, dRes] = await Promise.all([api.get('/courses'), api.get('/departments')]);
      setCourses(cRes.data.data || []);
      setDepartments(dRes.data.data || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const openAdd = () => { setEditing(null); setForm({ ...emptyCourse, department: departments[0]?._id || '' }); setModalOpen(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({
      code: c.code, name: c.name, degree: c.degree, department: c.department?._id || '',
      duration: c.duration, eligibility: c.eligibility, description: c.description,
      totalSeats: c.totalSeats, availableSeats: c.availableSeats, semesterFee: c.semesterFee,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, totalSeats: Number(form.totalSeats), availableSeats: Number(form.availableSeats), semesterFee: Number(form.semesterFee) };
      if (editing) { await api.put(`/courses/${editing._id}`, payload); toast.success('Course updated!'); }
      else { await api.post('/courses', payload); toast.success('Course added!'); }
      setModalOpen(false);
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/courses/${deleteTarget._id}`);
      toast.success('Course deleted.');
      setDeleteTarget(null);
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Manage Courses</h2>
          <p className="text-sm text-slate-500">Add, edit, delete courses and control available seat intake.</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><FiPlus /> Add Course</button>
      </div>

      {loading ? <Loader /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((c) => (
            <div key={c._id} className="glass-card p-5 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{c.code}</span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-brand-blue hover:bg-blue-50 dark:hover:bg-blue-500/20"><FiEdit2 className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteTarget(c)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/20"><FiTrash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <h3 className="font-display font-bold text-navy-900 dark:text-white">{c.name}</h3>
              <p className="text-xs text-slate-500 mb-3">{c.department?.name} • {c.duration}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 flex-1 line-clamp-2">{c.description}</p>
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/10 flex justify-between text-xs font-semibold">
                <span>Seats: {c.availableSeats}/{c.totalSeats}</span>
                <span className="text-brand-purple dark:text-sky-300">{formatINR(c.semesterFee)}/sem</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Course' : 'Add Course'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Course Code *</label><input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Department *</label>
              <select required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field">
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div><label className="label-text">Course Name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" /></div>
          <div className="grid sm:grid-cols-4 gap-4">
            <div><label className="label-text">Duration</label><input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Total Seats</label><input type="number" min={1} value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Available</label><input type="number" min={0} value={form.availableSeats} onChange={(e) => setForm({ ...form, availableSeats: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Sem Fee (₹)</label><input type="number" min={0} value={form.semesterFee} onChange={(e) => setForm({ ...form, semesterFee: e.target.value })} className="input-field" /></div>
          </div>
          <div><label className="label-text">Eligibility *</label><input required value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} className="input-field" /></div>
          <div><label className="label-text">Description *</label><textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" /></div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">Save Course</button></div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Course" message={`Delete ${deleteTarget?.name}?`} />
    </div>
  );
}
