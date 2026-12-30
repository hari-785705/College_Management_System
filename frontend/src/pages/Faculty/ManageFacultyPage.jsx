import React, { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiBook } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';

const emptyFaculty = {
  facultyId: '', fullName: '', email: '', mobile: '', department: '',
  designation: 'Assistant Professor', qualification: 'M.Tech', specialization: '',
  experienceYears: 3, assignedSubjects: '', password: '',
};

export default function ManageFacultyPage() {
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyFaculty);
  const [classForm, setClassForm] = useState({ department: '', year: 2, semester: 3, section: 'A', subjectCode: '', subjectName: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [fRes, dRes] = await Promise.all([api.get('/faculty'), api.get('/departments')]);
      setFaculty(fRes.data.data || []);
      setDepartments(dRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyFaculty, department: departments[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (f) => {
    setEditing(f);
    setForm({
      facultyId: f.facultyId,
      fullName: f.fullName,
      email: f.email,
      mobile: f.mobile,
      department: f.department?._id || '',
      designation: f.designation,
      qualification: f.qualification,
      specialization: f.specialization || '',
      experienceYears: f.experienceYears || 0,
      assignedSubjects: (f.assignedSubjects || []).join(', '),
      password: '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      if (editing) {
        await api.put(`/faculty/${editing._id}`, payload);
        toast.success('Faculty updated!');
      } else {
        await api.post('/faculty', payload);
        toast.success('Faculty added & portal login created!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAssignClass = async (e) => {
    e.preventDefault();
    try {
      const existing = (assignOpen.assignedClasses || []).map((c) => ({
        department: c.department?._id || c.department,
        year: c.year, semester: c.semester, section: c.section, subjectCode: c.subjectCode, subjectName: c.subjectName,
      }));
      const nextClasses = [...existing, { ...classForm, year: Number(classForm.year), semester: Number(classForm.semester) }];
      const nextSubs = Array.from(new Set([...(assignOpen.assignedSubjects || []), classForm.subjectCode.toUpperCase()]));
      await api.put(`/faculty/${assignOpen._id}`, { assignedClasses: nextClasses, assignedSubjects: nextSubs });
      toast.success('Class & subject assigned to faculty!');
      setAssignOpen(null);
      setClassForm({ department: '', year: 2, semester: 3, section: 'A', subjectCode: '', subjectName: '' });
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/faculty/${deleteTarget._id}`);
      toast.success('Faculty removed.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Faculty Management</h2>
          <p className="text-sm text-slate-500">Manage faculty profiles, subjects, and class access assignments.</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><FiPlus /> Add Faculty</button>
      </div>

      {loading ? <Loader /> : (
        <div className="table-shell">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Faculty</th>
                <th>ID</th>
                <th>Department</th>
                <th>Qualification</th>
                <th>Assigned Subjects</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {faculty.map((f) => (
                <tr key={f._id}>
                  <td>
                    <p className="font-semibold text-navy-900 dark:text-white">{f.fullName}</p>
                    <p className="text-xs text-slate-500">{f.designation} • {f.email}</p>
                  </td>
                  <td className="font-mono text-xs">{f.facultyId}</td>
                  <td><span className="badge bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">{f.department?.code}</span></td>
                  <td className="text-xs">{f.qualification}<p className="text-slate-500">{f.experienceYears} yrs exp.</p></td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {(f.assignedSubjects || []).map((s) => <span key={s} className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{s}</span>)}
                    </div>
                  </td>
                  <td>
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => { setAssignOpen(f); setClassForm({ ...classForm, department: f.department?._id || '' }); }} title="Assign Class & Subject" className="p-2 rounded-lg text-brand-purple hover:bg-purple-50 dark:hover:bg-purple-500/20"><FiBook className="w-4 h-4" /></button>
                      <button onClick={() => openEdit(f)} className="p-2 rounded-lg text-brand-blue hover:bg-blue-50 dark:hover:bg-blue-500/20"><FiEdit2 className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteTarget(f)} className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/20"><FiTrash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Faculty' : 'Add Faculty Member'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Faculty ID *</label><input required value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value })} className="input-field" placeholder="FAC015" /></div>
            <div><label className="label-text">Full Name *</label><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Email *</label><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Mobile *</label><input required pattern="[0-9]{10}" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div><label className="label-text">Department *</label>
              <select required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field">
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div><label className="label-text">Designation *</label><input required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Qualification *</label><input required value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Assigned Subjects (comma-separated)</label><input value={form.assignedSubjects} onChange={(e) => setForm({ ...form, assignedSubjects: e.target.value })} className="input-field" placeholder="CS301, CS302" /></div>
            <div><label className="label-text">Experience (Years)</label><input type="number" min={0} value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} className="input-field" /></div>
          </div>
          {!editing && <div><label className="label-text">Initial Password (optional)</label><input type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" placeholder="Default: Faculty@12345" /></div>}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editing ? 'Update' : 'Add Faculty'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!assignOpen} onClose={() => setAssignOpen(null)} title="Assign Class & Subject" subtitle={assignOpen?.fullName}>
        <form onSubmit={handleAssignClass} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Department</label>
              <select required value={classForm.department} onChange={(e) => setClassForm({ ...classForm, department: e.target.value })} className="input-field">
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div><label className="label-text">Section</label><input required value={classForm.section} onChange={(e) => setClassForm({ ...classForm, section: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Year</label><input type="number" min={1} max={4} required value={classForm.year} onChange={(e) => setClassForm({ ...classForm, year: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Semester</label><input type="number" min={1} max={8} required value={classForm.semester} onChange={(e) => setClassForm({ ...classForm, semester: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Subject Code *</label><input required value={classForm.subjectCode} onChange={(e) => setClassForm({ ...classForm, subjectCode: e.target.value })} className="input-field" placeholder="CS305" /></div>
            <div><label className="label-text">Subject Name *</label><input required value={classForm.subjectName} onChange={(e) => setClassForm({ ...classForm, subjectName: e.target.value })} className="input-field" placeholder="Computer Graphics" /></div>
          </div>
          <button type="submit" className="btn-primary w-full">Assign Class</button>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Remove Faculty" message={`Delete ${deleteTarget?.fullName} and revoke their portal login?`} />
    </div>
  );
}
