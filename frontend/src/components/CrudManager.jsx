import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEdit2, FiInbox, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import { errMsg } from '../services/api';
import useFetch from '../hooks/useFetch';
import DynamicForm, { validateFields } from './DynamicForm.jsx';
import Modal from './Modal.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Loader, { Spinner } from './Loader.jsx';

const idOf = (v) => (v && typeof v === 'object' && v._id ? v._id : v);

/** Generic list + add/edit modal + delete confirmation, driven by a field/column config. */
export default function CrudManager({ title, subtitle, icon: Icon, api, columns, fields, lookups = {}, label = 'Record' }) {
  const { data, loading, error, reload } = useFetch(() => api.list(), []);
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // { id? }
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const emptyForm = () => Object.fromEntries(fields.map((f) => [f.name, f.type === 'checkbox' ? f.default ?? true : f.default ?? '']));

  const openAdd = () => {
    setForm(emptyForm());
    setErrors({});
    setModal({});
  };

  const openEdit = (item) => {
    const next = {};
    fields.forEach((f) => {
      let v = idOf(item[f.name]);
      if (f.type === 'date' && v) v = String(v).slice(0, 10);
      next[f.name] = v ?? (f.type === 'checkbox' ? false : '');
    });
    setForm(next);
    setErrors({});
    setModal({ id: item._id });
  };

  // ?add=1 (dashboard quick action) opens the add dialog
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

    const payload = {};
    fields.forEach((f) => {
      let v = form[f.name];
      if (f.type === 'number') v = v === '' ? undefined : Number(v);
      if (f.type === 'date' && v === '') v = null;
      payload[f.name] = v;
    });

    setSaving(true);
    try {
      if (modal.id) await api.update(modal.id, payload);
      else await api.create(payload);
      toast.success(`${label} ${modal.id ? 'updated' : 'added'} successfully`);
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
      await api.remove(toDelete._id);
      toast.success(`${label} deleted`);
      setToDelete(null);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setDeleting(false);
    }
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data || []).filter((i) => !q || JSON.stringify(i).toLowerCase().includes(q));
  }, [data, search]);

  return (
    <>
      <div className="page-head">
        <div>
          <h2 className="d-flex align-items-center gap-2">{Icon && <Icon className="text-primary" />} {title}</h2>
          {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
        </div>
        <button className="btn btn-gradient" onClick={openAdd}><FiPlus className="me-1" /> Add {label}</button>
      </div>

      <div className="glass toolbar">
        <div className="input-icon" style={{ maxWidth: 360 }}>
          <FiSearch className="lead-icon" />
          <input className="form-control" placeholder={`Search ${title.toLowerCase()}...`} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="glass overflow-hidden">
        {loading ? (
          <Loader />
        ) : error ? (
          <div className="empty-state text-danger">{error}</div>
        ) : rows.length === 0 ? (
          <div className="empty-state"><FiInbox /><div>No records found</div></div>
        ) : (
          <div className="table-responsive">
            <table className="table table-glass align-middle">
              <thead>
                <tr>
                  {columns.map((c) => <th key={c.label}>{c.label}</th>)}
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item._id}>
                    {columns.map((c) => <td key={c.label}>{c.render ? c.render(item) : item[c.key] ?? '—'}</td>)}
                    <td className="text-end text-nowrap">
                      <button className="icon-btn edit me-1" title="Edit" onClick={() => openEdit(item)}><FiEdit2 /></button>
                      <button className="icon-btn del" title="Delete" onClick={() => setToDelete(item)}><FiTrash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!modal}
        size="lg"
        title={`${modal?.id ? 'Edit' : 'Add'} ${label}`}
        onClose={() => !saving && setModal(null)}
        footer={
          <>
            <button className="btn btn-light" onClick={() => setModal(null)} disabled={saving}>Cancel</button>
            <button className="btn btn-gradient" onClick={submit} disabled={saving}>{saving ? <Spinner /> : modal?.id ? 'Update' : 'Save'}</button>
          </>
        }
      >
        <DynamicForm fields={fields} values={form} errors={errors} lookups={lookups} onChange={(k, v) => setForm((p) => ({ ...p, [k]: v }))} />
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        message={`Are you sure you want to delete this ${label.toLowerCase()}? This action cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
