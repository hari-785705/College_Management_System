import React, { useEffect, useState } from 'react';
import { FiBell, FiMail, FiCheck, FiSend } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime, getStatusBadgeClass } from '../../utils/formatters';
import Loader from '../../components/Loader';

export default function NotificationsPage() {
  const { user, setUnreadCount } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [tab, setTab] = useState(isAdmin ? 'dispatch' : 'inbox');
  const [inbox, setInbox] = useState([]);
  const [history, setHistory] = useState([]);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ targetType: 'email', recipientEmail: '', recipientRole: 'student', title: '', message: '', channel: 'both' });
  const [sending, setSending] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const mRes = await api.get('/notifications/me');
      setInbox(mRes.data.data || []);
      setUnreadCount(mRes.data.unreadCount || 0);
      if (isAdmin) {
        const hRes = await api.get('/notifications/history');
        setHistory(hRes.data.data || []);
        setSmtpConfigured(Boolean(hRes.data.smtpConfigured));
      }
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    loadData();
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    toast.success('All marked as read.');
    loadData();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/notifications/send', form);
      if (data.emailStatus === 'sent' || data.sentCount > 0) toast.success(data.message);
      else toast.info(data.message);
      setForm({ ...form, title: '', message: '', recipientEmail: '' });
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSending(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">
            {isAdmin ? 'Email & Notification Center' : 'My Notifications'}
          </h2>
          <p className="text-sm text-slate-500">
            {isAdmin ? (smtpConfigured ? 'SMTP Live Delivery Enabled' : 'SMTP Not Configured — emails are logged honestly as skipped_no_smtp') : 'Alerts, fee confirmations, attendance warnings & announcements.'}
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <>
              <button onClick={() => setTab('dispatch')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'dispatch' ? 'btn-primary' : 'btn-secondary'}`}><FiMail /> Send Email</button>
              <button onClick={() => setTab('history')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'history' ? 'btn-primary' : 'btn-secondary'}`}>Delivery Logs</button>
            </>
          )}
          <button onClick={() => setTab('inbox')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'inbox' ? 'btn-primary' : 'btn-secondary'}`}><FiBell /> Inbox</button>
        </div>
      </div>

      {loading ? <Loader /> : tab === 'dispatch' && isAdmin ? (
        <div className="glass-card p-6 max-w-2xl">
          <form onSubmit={handleSend} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="label-text">Target Mode</label>
                <select value={form.targetType} onChange={(e) => setForm({ ...form, targetType: e.target.value })} className="input-field">
                  <option value="email">Specific Email</option>
                  <option value="role">Broadcast to Role</option>
                </select>
              </div>
              {form.targetType === 'email' ? (
                <div><label className="label-text">Recipient Email *</label><input type="email" required value={form.recipientEmail} onChange={(e) => setForm({ ...form, recipientEmail: e.target.value })} className="input-field" placeholder="student@nitm.edu.in" /></div>
              ) : (
                <div><label className="label-text">Target Role</label>
                  <select value={form.recipientRole} onChange={(e) => setForm({ ...form, recipientRole: e.target.value })} className="input-field">
                    <option value="student">All Students</option><option value="faculty">All Faculty</option><option value="all">All Users</option>
                  </select>
                </div>
              )}
            </div>
            <div><label className="label-text">Subject / Title *</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Message *</label><textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field" /></div>
            <button type="submit" disabled={sending} className="btn-primary"><FiSend /> {sending ? 'Dispatching...' : 'Send Notification'}</button>
          </form>
        </div>
      ) : tab === 'history' && isAdmin ? (
        <div className="table-shell">
          <table className="erp-table">
            <thead><tr><th>Recipient</th><th>Title</th><th>Type</th><th>Channel</th><th>Email Status</th><th>Time</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h._id}>
                  <td className="text-xs">{h.recipientEmail || h.recipientUser?.email || h.recipientRole}</td>
                  <td className="font-semibold text-xs">{h.title}</td>
                  <td><span className="badge bg-slate-100 dark:bg-white/10">{h.type}</span></td>
                  <td className="text-xs uppercase">{h.channel}</td>
                  <td><span className={`badge ${getStatusBadgeClass(h.emailStatus)}`}>{h.emailStatus}</span></td>
                  <td className="text-xs text-slate-500">{formatDateTime(h.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-3">
          {inbox.some((n) => !n.isRead) && (
            <button onClick={markAllRead} className="btn-secondary text-xs py-1.5 px-3"><FiCheck /> Mark all read</button>
          )}
          {inbox.map((n) => (
            <div key={n._id} className={`glass-card p-5 flex items-start justify-between gap-4 ${!n.isRead ? 'border-l-4 border-l-brand-blue' : 'opacity-85'}`}>
              <div>
                <h3 className="font-bold text-navy-900 dark:text-white">{n.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-line">{n.message}</p>
                <p className="text-xs text-slate-400 mt-2">{formatDateTime(n.createdAt)} • {n.type}</p>
              </div>
              {!n.isRead && <button onClick={() => markRead(n._id)} className="btn-secondary py-1 px-2.5 text-xs shrink-0">Mark Read</button>}
            </div>
          ))}
          {inbox.length === 0 && <div className="glass-card p-10 text-center text-slate-500">Your notification inbox is empty.</div>}
        </div>
      )}
    </div>
  );
}
