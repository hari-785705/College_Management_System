import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatters';
import Loader from '../../components/Loader';

export default function StudentProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ mobile: '', address: '', bloodGroup: '', guardianName: '', guardianMobile: '' });
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const s = user?.profile;
    if (s) {
      setForm({
        mobile: s.mobile || '',
        address: s.address || '',
        bloodGroup: s.bloodGroup || '',
        guardianName: s.guardianName || '',
        guardianMobile: s.guardianMobile || '',
      });
    }
  }, [user]);

  if (!user?.profile) return <Loader />;
  const s = user.profile;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photo) fd.append('photo', photo);
      await api.put(`/students/${s._id}`, fd);
      await refreshUser();
      toast.success('Profile updated successfully!');
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">My Student Profile</h2>
      <div className="glass-card p-6 grid sm:grid-cols-2 gap-4 text-sm">
        <div><span className="text-xs text-slate-500 block">Full Name</span><strong>{s.fullName}</strong></div>
        <div><span className="text-xs text-slate-500 block">Roll Number</span><strong className="font-mono text-brand-purple dark:text-sky-300">{s.rollNumber}</strong></div>
        <div><span className="text-xs text-slate-500 block">Student ID</span><strong className="font-mono">{s.studentId}</strong></div>
        <div><span className="text-xs text-slate-500 block">Email</span><strong>{s.email}</strong></div>
        <div><span className="text-xs text-slate-500 block">Department</span><strong>{s.department?.name}</strong></div>
        <div><span className="text-xs text-slate-500 block">Year / Semester</span><strong>Year {s.year} • Sem {s.semester} ({s.section})</strong></div>
        <div><span className="text-xs text-slate-500 block">Date of Birth</span><strong>{formatDate(s.dob)}</strong></div>
        <div><span className="text-xs text-slate-500 block">Admission Date</span><strong>{formatDate(s.admissionDate)}</strong></div>
      </div>

      <form onSubmit={handleSave} className="glass-card p-6 space-y-4">
        <h3 className="font-display font-bold">Update Permitted Information</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label-text">Mobile</label><input pattern="[0-9]{10}" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="input-field" /></div>
          <div><label className="label-text">Blood Group</label>
            <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="input-field">
              <option value="">Select</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div><label className="label-text">Guardian Name</label><input value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} className="input-field" /></div>
          <div><label className="label-text">Guardian Mobile</label><input value={form.guardianMobile} onChange={(e) => setForm({ ...form, guardianMobile: e.target.value })} className="input-field" /></div>
        </div>
        <div><label className="label-text">Address</label><textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" /></div>
        <div><label className="label-text">Profile Photo (JPG/PNG/WEBP)</label><input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] || null)} className="input-field text-xs" /></div>
        <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Update Profile'}</button>
      </form>
    </div>
  );
}
