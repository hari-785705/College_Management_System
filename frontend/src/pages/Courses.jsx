import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiBook, FiClock, FiEdit2, FiEye, FiInbox, FiPlus, FiSearch, FiTrash2, FiUsers, FiCheckCircle } from 'react-icons/fi';
import { coursesApi, departmentsApi, errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch';
import DynamicForm, { validateFields } from '../components/DynamicForm.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Loader, { Spinner } from '../components/Loader.jsx';

const fields = [
  { name: 'name', label: 'Course Name', required: true },
  { name: 'code', label: 'Course Code', required: true },
  { name: 'department', label: 'Department', type: 'select', options: 'departments', required: true },
  { name: 'duration', label: 'Duration', required: true, placeholder: 'e.g. 4 Years' },
  { name: 'eligibility', label: 'Eligibility', required: true, col: 8 },
  { name: 'availableSeats', label: 'Available Seats', type: 'number', min: 0, required: true, col: 4 },
  { name: 'description', label: 'Description', type: 'textarea', required: true, col: 12 },
];

const idOf = (v) => (v && typeof v === 'object' && v._id ? v._id : v);

export default function Courses({ embedded = false }) {
  const { isAuthenticated } = useAuth();
  const { data: courses, loading, error, reload } = useFetch(() => coursesApi.list(), []);
  const { data: departments } = useFetch(() => departmentsApi.list(), []);
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const lookups = { departments: (departments || []).map((d) => ({ value: d._id, label: d.name })) };

  const openAdd = () => {
    setForm({ name: '', code: '', department: '', duration: '4 Years', eligibility: '', availableSeats: '', description: '' });
    setErrors({});
    setModal({});
  };
  const openEdit = (c) => {
    setForm(Object.fromEntries(fields.map((f) => [f.name, idOf(c[f.name]) ?? ''])));
    setErrors({});
    setModal({ id: c._id });
  };

  useEffect(() => {
    if (params.get('add') && isAuthenticated) {
      openAdd();
      setParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async () => {
    const errs = validateFields(fields, form);
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error('Please fix the highlighted fields');
    const payload = { ...form, availableSeats: Number(form.availableSeats) };
    setSaving(true);
    try {
      if (modal.id) await coursesApi.update(modal.id, payload);
      else await coursesApi.create(payload);
      toast.success(`Course ${modal.id ? 'updated' : 'added'} successfully`);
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
      await coursesApi.remove(toDelete._id);
      toast.success('Course deleted');
      setToDelete(null);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setDeleting(false);
    }
  };

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (courses || []).filter((c) => !q || `${c.name} ${c.code} ${c.department?.name}`.toLowerCase().includes(q));
  }, [courses, search]);

  return (
    <>
      {embedded ? (
        <div className="page-head">
          <div><h2>Manage Courses</h2><p className="text-muted mb-0">Add, edit, update and delete courses</p></div>
        </div>
      ) : (
        <div className="page-hero"><div className="container"><h1>Our Courses</h1><p className="mb-0 opacity-75">Choose from a wide range of undergraduate programmes</p></div></div>
      )}

      <div className={embedded ? '' : 'container pb-5'}>
        <div className="glass toolbar d-flex flex-wrap gap-3 justify-content-between align-items-center">
          <div className="input-icon flex-grow-1" style={{ maxWidth: 380 }}>
            <FiSearch className="lead-icon" />
            <input className="form-control" placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {isAuthenticated && <button className="btn btn-gradient" onClick={openAdd}><FiPlus className="me-1" /> Add Course</button>}
        </div>

        {loading ? <Loader /> : error ? <div className="empty-state text-danger">{error}</div> : list.length === 0 ? (
          <div className="empty-state glass"><FiInbox /><div>No courses found</div></div>
        ) : (
          <div className="row g-4">
            <AnimatePresence>
              {list.map((c, i) => (
                <div className="col-md-6 col-xl-4" key={c._id}>
                  <motion.div layout className="glass course-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.05 }}>
                    <div className="head">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <h5 className="mb-1">{c.name}</h5>
                        <span className="code">{c.code}</span>
                      </div>
                      <small className="opacity-75">{c.department?.name}</small>
                    </div>
                    <div className="body">
                      <div className="meta-row"><FiClock /> Duration: <b>{c.duration}</b></div>
                      <div className="meta-row"><FiCheckCircle /> {c.eligibility}</div>
                      <div className="meta-row mb-2"><FiUsers /> Available seats: <span className={`badge-soft ${c.availableSeats > 0 ? 'badge-green' : 'badge-red'}`}>{c.availableSeats > 0 ? c.availableSeats : 'Full'}</span></div>
                      <p className="desc">{c.description}</p>
                      <div className="mt-auto d-flex gap-2 align-items-center">
                        <button className="btn btn-gradient btn-sm flex-grow-1" onClick={() => setDetail(c)}><FiEye className="me-1" /> View Details</button>
                        {isAuthenticated && (
                          <>
                            <button className="icon-btn edit" title="Edit" onClick={() => openEdit(c)}><FiEdit2 /></button>
                            <button className="icon-btn del" title="Delete" onClick={() => setToDelete(c)}><FiTrash2 /></button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Modal open={!!detail} title={detail?.name} onClose={() => setDetail(null)} footer={<button className="btn btn-light" onClick={() => setDetail(null)}>Close</button>}>
        {detail && (
          <>
            <div className="d-flex flex-wrap gap-2 mb-3">
              <span className="badge-soft badge-purple">{detail.code}</span>
              <span className="badge-soft badge-blue">{detail.department?.name}</span>
              <span className={`badge-soft ${detail.availableSeats > 0 ? 'badge-green' : 'badge-red'}`}>{detail.availableSeats} seats</span>
            </div>
            <div className="meta-row"><FiClock /> Duration: <b>{detail.duration}</b></div>
            <div className="meta-row"><FiBook /> Eligibility: <b>{detail.eligibility}</b></div>
            <p className="mt-3 mb-0 text-muted">{detail.description}</p>
          </>
        )}
      </Modal>

      <Modal
        open={!!modal}
        size="lg"
        title={`${modal?.id ? 'Edit' : 'Add'} Course`}
        onClose={() => !saving && setModal(null)}
        footer={
          <>
            <button className="btn btn-light" onClick={() => setModal(null)} disabled={saving}>Cancel</button>
            <button className="btn btn-gradient" onClick={submit} disabled={saving}>{saving ? <Spinner /> : modal?.id ? 'Update Course' : 'Save Course'}</button>
          </>
        }
      >
        <DynamicForm fields={fields} values={form} errors={errors} lookups={lookups} onChange={(k, v) => setForm((p) => ({ ...p, [k]: v }))} />
      </Modal>

      <ConfirmDialog open={!!toDelete} message={`Delete the course "${toDelete?.name}"? This cannot be undone.`} loading={deleting} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
