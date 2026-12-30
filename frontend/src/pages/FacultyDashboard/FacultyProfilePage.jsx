import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/Loader';

export default function FacultyProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ mobile: '', specialization: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.profile) {
      setForm({ mobile: user.profile.mobile || '', specialization: user.profile.specialization || '' });
    }
  }, [user]);

  if (!user?.profile) return <Loader />;
  const f = user.profile;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/faculty/${f._id}`, form);
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">My Faculty Profile</h2>
      <div className="glass-card p-6 grid sm:grid-cols-2 gap-4 text-sm">
        <div><span className="text-xs text-slate-500 block">Full Name</span><strong>{f.fullName}</strong></div>
        <div><span className="text-xs text-slate-500 block">Faculty ID</span><strong className="font-mono">{f.facultyId}</strong></div>
        <div><span className="text-xs text-slate-500 block">Email</span><strong>{f.email}</strong></div>
        <div><span className="text-xs text-slate-500 block">Department</span><strong>{f.department?.name}</strong></div>
        <div><span className="text-xs text-slate-500 block">Designation</span><strong>{f.designation}</strong></div>
        <div><span className="text-xs text-slate-500 block">Qualification</span><strong>{f.qualification}</strong></div>
      </div>

      <form onSubmit={handleSave} className="glass-card p-6 space-y-4">
        <h3 className="font-display font-bold">Update Contact Details</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label-text">Mobile Number</label><input pattern="[0-9]{10}" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="input-field" /></div>
          <div><label className="label-text">Specialization</label><input value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="input-field" /></div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
      </form>
    </div>
  );
}
