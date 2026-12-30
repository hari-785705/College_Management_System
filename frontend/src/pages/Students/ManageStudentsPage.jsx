import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiEye, FiCreditCard } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage, getAssetUrl } from '../../services/api';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';
import { downloadIdCardPdf } from '../../utils/pdfGenerators';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';

const emptyForm = {
  studentId: '', fullName: '', rollNumber: '', email: '', mobile: '',
  gender: 'Male', dob: '2005-01-15', department: '', course: '',
  year: 1, semester: 1, section: 'A', address: '', bloodGroup: 'O+',
  guardianName: '', guardianMobile: '', academicYear: '2026-2027', password: '',
};

export default function ManageStudentsPage() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [photoFile, setPhotoFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, dRes, cRes] = await Promise.all([
        api.get('/students', { params: { search, department: deptFilter } }),
        api.get('/departments'),
        api.get('/courses'),
      ]);
      setStudents(sRes.data.data || []);
      setDepartments(dRes.data.data || []);
      setCourses(cRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, deptFilter]);

  useEffect(() => {
    const t = setTimeout(loadData, 250);
    return () => clearTimeout(t);
  }, [loadData]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, department: departments[0]?._id || '' });
    setPhotoFile(null);
    setModalOpen(true);
  };

  const openEdit = (st) => {
    setEditing(st);
    setForm({
      studentId: st.studentId || '',
      fullName: st.fullName || '',
      rollNumber: st.rollNumber || '',
      email: st.email || '',
      mobile: st.mobile || '',
      gender: st.gender || 'Male',
      dob: st.dob ? st.dob.slice(0, 10) : '',
      department: st.department?._id || st.department || '',
      course: st.course?._id || st.course || '',
      year: st.year || 1,
      semester: st.semester || 1,
      section: st.section || 'A',
      address: st.address || '',
      bloodGroup: st.bloodGroup || '',
      guardianName: st.guardianName || '',
      guardianMobile: st.guardianMobile || '',
      academicYear: st.academicYear || '2026-2027',
      password: '',
    });
    setPhotoFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'password' && !v) return;
        if (v !== '' && v !== null && v !== undefined) fd.append(k, v);
      });
      if (photoFile) fd.append('photo', photoFile);

      if (editing) {
        await api.put(`/students/${editing._id}`, fd);
        toast.success('Student record updated!');
      } else {
        await api.post('/students', fd);
        toast.success('Student added, account activated & QR ID card generated!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/students/${deleteTarget._id}`);
      toast.success('Student deleted.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleGenerateId = async (studentId) => {
    try {
      const { data } = await api.post(`/id-cards/generate/${studentId}`);
      downloadIdCardPdf(data.data);
      toast.success('ID Card generated & downloaded as PDF!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Student Management</h2>
          <p className="text-sm text-slate-500">Add, edit, filter students and generate QR-verified ID cards.</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><FiPlus /> Add Student</button>
      </div>

      <div className="glass-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-3 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, roll no, ID or email..." className="input-field pl-10" />
        </div>
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="input-field sm:w-64">
          <option value="">All Departments</option>
          {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
      </div>

      {loading ? <Loader /> : (
        <div className="table-shell">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll No / ID</th>
                <th>Department</th>
                <th>Academic</th>
                <th>Contact</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((st) => (
                <tr key={st._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple text-white text-xs font-bold flex items-center justify-center overflow-hidden shrink-0">
                        {st.photo ? <img src={getAssetUrl(st.photo)} alt="" className="w-full h-full object-cover" /> : st.fullName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-navy-900 dark:text-white">{st.fullName}</p>
                        <p className="text-xs text-slate-500">{st.gender} • {st.bloodGroup || 'N/A'}</p>
                      </div>
                    </div>
                  </td>
                  <td><span className="font-mono text-xs font-bold text-brand-purple dark:text-sky-300">{st.rollNumber}</span><p className="text-[11px] text-slate-500">{st.studentId}</p></td>
                  <td>{st.department?.code || '—'}</td>
                  <td>Yr {st.year} / Sem {st.semester} ({st.section})</td>
                  <td className="text-xs"><p>{st.email}</p><p className="text-slate-500">{st.mobile}</p></td>
                  <td><span className={`badge ${getStatusBadgeClass(st.status)}`}>{st.status}</span></td>
                  <td>
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => setViewing(st)} title="View" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"><FiEye className="w-4 h-4" /></button>
                      <button onClick={() => handleGenerateId(st._id)} title="Generate ID Card PDF" className="p-2 rounded-lg hover:bg-purple-50 text-brand-purple dark:hover:bg-purple-500/20"><FiCreditCard className="w-4 h-4" /></button>
                      <button onClick={() => openEdit(st)} title="Edit" className="p-2 rounded-lg hover:bg-blue-50 text-brand-blue dark:hover:bg-blue-500/20"><FiEdit2 className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteTarget(st)} title="Delete" className="p-2 rounded-lg hover:bg-rose-50 text-rose-600 dark:hover:bg-rose-500/20"><FiTrash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {students.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-slate-500">No students found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Student' : 'Add New Student'} subtitle={editing ? editing.rollNumber : 'Creates Student record, User login & QR ID Card'} size="xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div><label className="label-text">Student ID *</label><input required value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="input-field" placeholder="STU2026041" /></div>
            <div><label className="label-text">Roll Number *</label><input required value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} className="input-field" placeholder="CSE25041" /></div>
            <div><label className="label-text">Full Name *</label><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div><label className="label-text">Email *</label><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Mobile (10 digits) *</label><input required pattern="[0-9]{10}" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Date of Birth *</label><input required type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-4 gap-4">
            <div><label className="label-text">Department *</label>
              <select required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field">
                <option value="">Select Dept</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div><label className="label-text">Course</label>
              <select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="input-field">
                <option value="">Optional</option>
                {courses.map((c) => <option key={c._id} value={c._id}>{c.code} - {c.name}</option>)}
              </select>
            </div>
            <div><label className="label-text">Gender</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="input-field">
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div><label className="label-text">Blood Group</label>
              <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="input-field">
                <option value="">Select</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => <option key={bg}>{bg}</option>)}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-4 gap-4">
            <div><label className="label-text">Year</label><input type="number" min={1} max={4} required value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Semester</label><input type="number" min={1} max={8} required value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Section</label><input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Profile Photo</label><input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="input-field text-xs" /></div>
          </div>
          <div><label className="label-text">Address *</label><input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" /></div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div><label className="label-text">Guardian Name</label><input value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Guardian Mobile</label><input value={form.guardianMobile} onChange={(e) => setForm({ ...form, guardianMobile: e.target.value })} className="input-field" /></div>
            {!editing && <div><label className="label-text">Initial Password (optional)</label><input type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" placeholder="Default: Student@12345" /></div>}
          </div>
          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editing ? 'Update Student' : 'Create Student'}</button>
          </div>
        </form>
      </Modal>

      {/* Profile Modal */}
      <Modal isOpen={!!viewing} onClose={() => setViewing(null)} title={viewing?.fullName} subtitle={`${viewing?.rollNumber} • ${viewing?.studentId}`}>
        {viewing && (
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            {[
              ['Department', viewing.department?.name],
              ['Year / Semester', `Year ${viewing.year} / Sem ${viewing.semester} (${viewing.section})`],
              ['Email', viewing.email],
              ['Mobile', viewing.mobile],
              ['Gender', viewing.gender],
              ['Date of Birth', formatDate(viewing.dob)],
              ['Blood Group', viewing.bloodGroup || 'N/A'],
              ['Admission Date', formatDate(viewing.admissionDate)],
              ['Guardian', viewing.guardianName || '—'],
              ['Status', viewing.status],
            ].map(([k, v]) => (
              <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800"><span className="text-xs text-slate-500 block">{k}</span><strong>{v}</strong></div>
            ))}
            <div className="sm:col-span-2 p-3 rounded-xl bg-slate-50 dark:bg-navy-800"><span className="text-xs text-slate-500 block">Address</span><strong>{viewing.address}</strong></div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Student Record"
        message={`Are you sure you want to permanently remove ${deleteTarget?.fullName} (${deleteTarget?.rollNumber})? Their login account and ID card will also be removed.`}
      />
    </div>
  );
}
