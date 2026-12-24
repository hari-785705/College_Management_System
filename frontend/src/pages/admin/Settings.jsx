import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiLock, FiTrash2 } from 'react-icons/fi';
import { authApi, errMsg } from '../../services/api';
import { formatDate } from '../../constants';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import Loader, { Spinner } from '../../components/Loader.jsx';

export default function Settings() {
  const { admin, isSuperAdmin } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const { data: admins, loading, reload } = useFetch(() => (isSuperAdmin ? authApi.admins() : Promise.resolve([])), [isSuperAdmin]);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return toast.error('New passwords do not match');
    setSaving(true);
    try {
      const res = await authApi.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success(res.message);
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const removeAdmin = async () => {
    setDeleting(true);
    try {
      await authApi.removeAdmin(toDelete._id);
      toast.success('Admin removed');
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="page-head"><div><h2>Settings</h2><p className="text-muted mb-0">Your profile and security</p></div></div>
      <div className="row g-3">
        <div className="col-lg-5">
          <div className="glass p-4 h-100">
            <h5 className="mb-3">Profile</h5>
            {[
              ['Name', admin.name],
              ['Username', admin.username],
              ['Email', admin.email],
              ['Mobile', admin.mobile],
              ['Role', admin.role === 'superadmin' ? 'Super Admin' : 'Admin'],
            ].map(([k, v]) => (
              <div className="d-flex justify-content-between border-bottom py-2" key={k}><span className="text-muted">{k}</span><b>{v}</b></div>
            ))}
          </div>
        </div>
        <div className="col-lg-7">
          <form className="glass p-4 h-100" onSubmit={submit}>
            <h5 className="mb-3"><FiLock className="me-2" />Change Password</h5>
            <div className="mb-3"><label className="form-label">Current password</label><input type={show ? 'text' : 'password'} className="form-control" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} required /></div>
            <div className="mb-3"><label className="form-label">New password</label><input type={show ? 'text' : 'password'} className="form-control" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} required /><small className="text-muted">8+ characters with upper & lower case, a number and a symbol</small></div>
            <div className="mb-3"><label className="form-label">Confirm new password</label><input type={show ? 'text' : 'password'} className="form-control" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required /></div>
            <div className="d-flex justify-content-between align-items-center">
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setShow(!show)}>{show ? <FiEyeOff className="me-1" /> : <FiEye className="me-1" />}{show ? 'Hide' : 'Show'} passwords</button>
              <button className="btn btn-gradient" disabled={saving}>{saving ? <Spinner /> : 'Update Password'}</button>
            </div>
          </form>
        </div>

        {isSuperAdmin && (
          <div className="col-12">
            <div className="glass overflow-hidden">
              <h5 className="p-3 mb-0 border-bottom">Administrators</h5>
              {loading ? <Loader /> : (
                <div className="table-responsive">
                  <table className="table table-glass align-middle">
                    <thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Last login</th><th /></tr></thead>
                    <tbody>
                      {(admins || []).map((a) => (
                        <tr key={a._id}>
                          <td>{a.name}</td><td>{a.username}</td><td>{a.email}</td>
                          <td><span className={`badge-soft ${a.role === 'superadmin' ? 'badge-purple' : 'badge-blue'}`}>{a.role}</span></td>
                          <td>{a.lastLogin ? formatDate(a.lastLogin) : '—'}</td>
                          <td className="text-end">{a._id !== admin._id && <button className="icon-btn del" title="Remove admin" onClick={() => setToDelete(a)}><FiTrash2 /></button>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <ConfirmDialog open={!!toDelete} message={`Remove admin "${toDelete?.name}"? They will lose access immediately.`} confirmText="Remove" loading={deleting} onConfirm={removeAdmin} onCancel={() => setToDelete(null)} />
    </>
  );
}
