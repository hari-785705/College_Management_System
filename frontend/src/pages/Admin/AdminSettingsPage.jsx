import React, { useEffect, useState } from 'react';
import { FiSave, FiUserPlus, FiShield, FiLock } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import Loader from '../../components/Loader';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [integrations, setIntegrations] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteResult, setInviteResult] = useState(null);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/settings'), api.get('/settings/audit-logs')])
      .then(([sRes, aRes]) => {
        setSettings(sRes.data.data);
        setIntegrations(sRes.data.integrations);
        setAuditLogs(aRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/settings', settings);
      setSettings(data.data);
      toast.success(data.message);
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/admin/invites', { email: inviteEmail });
      setInviteResult(data);
      toast.success('Single-use admin invitation token generated!');
      setInviteEmail('');
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handlePw = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/change-password', pwForm);
      toast.success(data.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">System Settings & Security</h2>
        <p className="text-sm text-slate-500">Manage college profile, integration status, admin invitations, and audit logs.</p>
      </div>

      {/* Live Integration Status */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">SMTP Email Integration (Nodemailer)</p>
          <span className={`badge mt-2 ${integrations?.smtpConfigured ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
            {integrations?.smtpConfigured ? 'SMTP Configured & Active' : 'Not Configured (configure SMTP_* in backend/.env)'}
          </span>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Payment Gateway (Razorpay INR)</p>
          <span className={`badge mt-2 ${integrations?.payment?.mode === 'live' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
            {integrations?.payment?.mode === 'live' ? 'Live Razorpay Keys Active' : 'Test Simulation Mode (HMAC-SHA256 Verified)'}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={saveSettings} className="glass-card p-6 space-y-4">
          <h3 className="font-display font-bold text-lg flex items-center gap-2"><FiShield className="text-brand-purple" /> College Configuration</h3>
          <div><label className="label-text">College Name</label><input value={settings?.collegeName || ''} onChange={(e) => setSettings({ ...settings, collegeName: e.target.value })} className="input-field" /></div>
          <div><label className="label-text">Tagline</label><input value={settings?.tagline || ''} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} className="input-field" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label-text">Placement %</label><input type="number" min={0} max={100} value={settings?.placementPercentage ?? 94} onChange={(e) => setSettings({ ...settings, placementPercentage: Number(e.target.value) })} className="input-field" /></div>
            <div><label className="label-text">Attendance Min %</label><input type="number" min={50} max={95} value={settings?.attendanceThreshold ?? 75} onChange={(e) => setSettings({ ...settings, attendanceThreshold: Number(e.target.value) })} className="input-field" /></div>
          </div>
          <div><label className="label-text">Principal Name</label><input value={settings?.principalName || ''} onChange={(e) => setSettings({ ...settings, principalName: e.target.value })} className="input-field" /></div>
          <div><label className="label-text">Academic Year</label><input value={settings?.currentAcademicYear || ''} onChange={(e) => setSettings({ ...settings, currentAcademicYear: e.target.value })} className="input-field" /></div>
          <button type="submit" className="btn-primary"><FiSave /> Save Settings</button>
        </form>

        <div className="space-y-6">
          <form onSubmit={handleInvite} className="glass-card p-6 space-y-4">
            <h3 className="font-display font-bold text-lg flex items-center gap-2"><FiUserPlus className="text-brand-blue" /> Invite New Administrator</h3>
            <p className="text-xs text-slate-500">Generate a single-use invitation token valid for 48 hours. Required for adding any new admin account.</p>
            <div className="flex gap-2">
              <input required type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="new.admin@nitm.edu.in" className="input-field" />
              <button type="submit" className="btn-primary shrink-0">Generate</button>
            </div>
            {inviteResult && (
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-navy-800 text-xs space-y-1 break-all">
                <p><strong>Token:</strong> <code className="font-mono text-brand-purple">{inviteResult.inviteToken}</code></p>
                <p><strong>Register URL:</strong> {inviteResult.inviteUrl}</p>
                <p className="text-slate-500">Email status: {inviteResult.emailStatus}</p>
              </div>
            )}
          </form>

          <form onSubmit={handlePw} className="glass-card p-6 space-y-4">
            <h3 className="font-display font-bold text-lg flex items-center gap-2"><FiLock className="text-emerald-600" /> Change Password</h3>
            <input required type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} placeholder="Current password" className="input-field" />
            <input required minLength={8} type="password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} placeholder="New password (min 8 chars)" className="input-field" />
            <button type="submit" className="btn-secondary">Update Password</button>
          </form>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="glass-card p-6">
        <h3 className="font-display font-bold text-lg mb-4">Security & Admin Audit Logs</h3>
        <div className="table-shell">
          <table className="erp-table">
            <thead><tr><th>Time</th><th>Actor</th><th>Role</th><th>Action</th><th>Resource</th><th>Details</th></tr></thead>
            <tbody>
              {auditLogs.slice(0, 20).map((log) => (
                <tr key={log._id}>
                  <td className="text-xs text-slate-500">{formatDateTime(log.createdAt)}</td>
                  <td className="text-xs font-mono">{log.actorEmail || 'public'}</td>
                  <td><span className="badge bg-slate-100 dark:bg-white/10 uppercase text-[10px]">{log.actorRole}</span></td>
                  <td className="font-semibold text-xs">{log.action}</td>
                  <td className="text-xs">{log.resource}</td>
                  <td className="text-xs text-slate-500">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
