import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiEdit2, FiEye, FiInbox, FiMail, FiMapPin, FiPhone, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import { GENDERS, SEMESTERS, YEARS, avatarFor, formatDate } from '../constants';
import { departmentsApi, errMsg, studentsApi } from '../services/api';
import useFetch from '../hooks/useFetch';
import DynamicForm, { validateFields } from '../components/DynamicForm.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Loader, { Spinner } from '../components/Loader.jsx';

const fields = [
  { name: 'studentId', label: 'Student ID', required: true, placeholder: 'e.g. STU2026001' },
  { name: 'fullName', label: 'Full Name', required: true },
  { name: 'rollNumber', label: 'Roll Number', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'mobile', label: 'Mobile Number', type: 'tel', required: true, placeholder: '10 digits' },
  { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
  { name: 'dob', label: 'Date of Birth', type: 'date', required: true },
  { name: 'department', label: 'Department', type: 'select', options: 'departments', required: true },
  { name: 'year', label: 'Year', type: 'select', options: YEARS.map((y) => ({ value: y, label: `Year ${y}` })), required: true, col: 3 },
  { name: 'semester', label: 'Semester', type: 'select', options: SEMESTERS.map((s) => ({ value: s, label: `Semester ${s}` })), required: true, col: 3 },
  { name: 'address', label: 'Address', type: 'textarea', required: true, col: 12 },
  { name: 'photo', label: 'Profile Photo', type: 'image', col: 12 },
];

const idOf = (v) => (v && typeof v === 'object' && v._id ? v._id : v);
const emptyForm = Object.fromEntries(fields.map((f) => [f.name, '']));

export default function Students({ embedded = false }) {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [dept, setDept] = useState('');
  const [year, setYear] = useState('');

  const { data: departments } = useFetch(() => departmentsApi.list(), []);
  const { data: students, loading, error, reload } = useFetch(
    () => studentsApi.list({ search: debounced, department: dept, year }),
    [debounced, dept, year]
  );

  const [profile, setProfile] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const lookups = { departments: (departments || []).map((d) => ({ value: d._id, label: `${d.name} (${d.code})` })) };

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  const openAdd = () => {
    setForm(emptyForm);
    setErrors({});
    setModal({});
  };
  const openEdit = (s) => {
    const next = {};
    fields.forEach((f) => {
      let v = idOf(s[f.name]);
      if (f.name === 'dob' && v) v = String(v).slice(0, 10);
      next[f.name] = v ?? '';
    });
    setForm(next);
    setErrors({});
    setModal({ id: s._id });
  };

  useEffect(() => {
    if (params.get('add')) {
      openAdd();
      setParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async () => {
    const errs = validateFields(fields, form);
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error('Please fix the highlighted fields');
    const payload = { ...form, year: Number(form.year), semester: Number(form.semester) };
    setSaving(true);
    try {
      if (modal.id) await studentsApi.update(modal.id, payload);
      else await studentsApi.create(payload);
      toast.success(`Student ${modal.id ? 'updated' : 'added'} successfully`);
      setModal(null);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await studentsApi.remove(toDelete._id);
      toast.success('Student deleted');
      setToDelete(null);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      {embedded ? (
        <div className="page-head"><div><h2>Manage Students</h2><p className="text-muted mb-0">Add, search, edit and remove student records</p></div></div>
      ) : (
        <div className="page-hero"><div className="container"><h1>Students</h1><p className="mb-0 opacity-75">Student management module</p></div></div>
      )}

      <div className={embedded ? '' : 'container pb-5'}>
        <div className="glass toolbar">
          <div className="row g-2 align-items-center">
            <div className="col-md-4">
              <div className="input-icon"><FiSearch className="lead-icon" /><input className="form-control" placeholder="Search name, ID, roll no, email..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
            </div>
            <div className="col-6 col-md-3">
              <select className="form-select" value={dept} onChange={(e) => setDept(e.target.value)}>
                <option value="">All Departments</option>
                {(departments || []).map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-2">
              <select className="form-select" value={year} onChange={(e) => setYear(e.target.value)}>
                <option value="">All Years</option>
                {YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div className="col-md-3 text-md-end">
              <button className="btn btn-gradient" onClick={openAdd}><FiPlus className="me-1" /> Add Student</button>
            </div>
          </div>
        </div>

        <div className="glass overflow-hidden">
          {loading ? <Loader /> : error ? <div className="empty-state text-danger">{error}</div> : !students?.length ? (
            <div className="empty-state"><FiInbox /><div>No students found</div></div>
          ) : (
            <div className="table-responsive">
              <table className="table table-glass align-middle">
                <thead>
                  <tr><th>Student</th><th>ID</th><th>Roll No</th><th>Department</th><th>Year / Sem</th><th>Mobile</th><th className="text-end">Actions</th></tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <motion.tr key={s._id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 10) * 0.03 }}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img className="avatar" src={avatarFor(s)} alt="" />
                          <div><div className="fw-semibold">{s.fullName}</div><small className="text-muted">{s.email}</small></div>
                        </div>
                      </td>
                      <td>{s.studentId}</td>
                      <td>{s.rollNumber}</td>
                      <td><span className="badge-soft badge-purple">{s.department?.code || '—'}</span></td>
                      <td>Y{s.year} / S{s.semester}</td>
                      <td>{s.mobile}</td>
                      <td className="text-end text-nowrap">
                        <button className="icon-btn view me-1" title="View profile" onClick={() => setProfile(s)}><FiEye /></button>
                        <button className="icon-btn edit me-1" title="Edit" onClick={() => openEdit(s)}><FiEdit2 /></button>
                        <button className="icon-btn del" title="Delete" onClick={() => setToDelete(s)}><FiTrash2 /></button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {!loading && students && <p className="text-muted small mt-2">Showing {students.length} student(s)</p>}
      </div>

      {/* Profile */}
      <Modal open={!!profile} title="Student Profile" onClose={() => setProfile(null)} footer={<button className="btn btn-light" onClick={() => setProfile(null)}>Close</button>}>
        {profile && (
          <div className="text-center">
            <img className="avatar lg" src={avatarFor(profile)} alt="" />
            <h4 className="mt-3 mb-0">{profile.fullName}</h4>
            <p className="text-muted">{profile.department?.name}</p>
            <div className="row g-3 text-start mt-1">
              {[
                ['Student ID', profile.studentId],
                ['Roll Number', profile.rollNumber],
                ['Gender', profile.gender],
                ['Date of Birth', formatDate(profile.dob)],
                ['Year', `Year ${profile.year}`],
                ['Semester', `Semester ${profile.semester}`],
              ].map(([k, v]) => (
                <div className="col-6" key={k}><small className="text-muted d-block">{k}</small><b>{v}</b></div>
              ))}
              <div className="col-12"><FiMail className="me-2 text-primary" />{profile.email}</div>
              <div className="col-12"><FiPhone className="me-2 text-primary" />{profile.mobile}</div>
              <div className="col-12"><FiMapPin className="me-2 text-primary" />{profile.address}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / edit */}
      <Modal
        open={!!modal}
        size="lg"
        title={`${modal?.id ? 'Edit' : 'Add'} Student`}
        onClose={() => !saving && setModal(null)}
        footer={
          <>
            <button className="btn btn-light" onClick={() => setModal(null)} disabled={saving}>Cancel</button>
            <button className="btn btn-gradient" onClick={submit} disabled={saving}>{saving ? <Spinner /> : modal?.id ? 'Update Student' : 'Save Student'}</button>
          </>
        }
      >
        <DynamicForm fields={fields} values={form} errors={errors} lookups={lookups} onChange={(k, v) => setForm((p) => ({ ...p, [k]: v }))} />
      </Modal>

      <ConfirmDialog open={!!toDelete} message={`Delete student "${toDelete?.fullName}"? This cannot be undone.`} loading={deleting} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
