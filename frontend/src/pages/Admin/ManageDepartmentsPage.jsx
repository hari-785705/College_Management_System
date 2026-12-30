import React, { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';

const empty = { code: '', name: '', hod: '', building: 'Academic Block A', description: '', totalSeats: 120 };

export default function ManageDepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(empty);

  const loadData = async () => {
    setLoading(true);
    try { const { data } = await api.get('/departments'); setDepartments(data.data || []); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/departments/${editing._id}`, form); toast.success('Department updated!'); }
      else { await api.post('/departments', form); toast.success('Department created!'); }
      setModalOpen(false); loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handleDelete = async () => {
    try { await api.delete(`/departments/${deleteTarget._id}`); toast.success('Department deleted.'); setDeleteTarget(null); loadData(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Manage Departments</h2>
          <p className="text-sm text-slate-500">Academic divisions with live student, faculty, and course counts.</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(empty); setModalOpen(true); }} className="btn-primary"><FiPlus /> Add Department</button>
      </div>

      {loading ? <Loader /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {departments.map((d) => (
            <div key={d._id} className="glass-card p-5">
              <div className="flex justify-between items-start mb-2">
                <span className="badge bg-brand-gradient text-white">{d.code}</span>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(d); setForm({ code: d.code, name: d.name, hod: d.hod || '', building: d.building || '', description: d.description || '', totalSeats: d.totalSeats || 120 }); setModalOpen(true); }} className="p-1.5 text-brand-blue hover:bg-blue-50 rounded-lg"><FiEdit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setDeleteTarget(d)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"><FiTrash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <h3 className="font-bold text-sm text-navy-900 dark:text-white min-h-[2.5rem]">{d.name}</h3>
              <p className="text-xs text-slate-500 mt-1">HOD: {d.hod || 'TBA'}</p>
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-3 text-center text-xs">
                <div><strong className="block text-base text-navy-900 dark:text-white">{d.studentCount}</strong><span className="text-slate-500">Students</span></div>
                <div><strong className="block text-base text-navy-900 dark:text-white">{d.facultyCount}</strong><span className="text-slate-500">Faculty</span></div>
                <div><strong className="block text-base text-navy-900 dark:text-white">{d.courseCount}</strong><span className="text-slate-500">Courses</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Department' : 'Add Department'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Code *</label><input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Total Seats</label><input type="number" min={1} value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: Number(e.target.value) })} className="input-field" /></div>
          </div>
          <div><label className="label-text">Department Name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" /></div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Head of Department</label><input value={form.hod} onChange={(e) => setForm({ ...form, hod: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Building</label><input value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} className="input-field" /></div>
          </div>
          <div><label className="label-text">Description</label><textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" /></div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">Save</button></div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Department" message={`Delete ${deleteTarget?.name}?`} />
    </div>
  );
}
