import React, { useEffect, useState } from 'react';
import { FiTrash2, FiMail } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { formatDateTime, getStatusBadgeClass } from '../../utils/formatters';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';

export default function ContactEnquiriesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('Resolved');
  const [replyMessage, setReplyMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    try { const { data } = await api.get('/contact'); setMessages(data.data || []); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/contact/${selected._id}`, { status, replyMessage });
      toast.success(data.message);
      setSelected(null);
      setReplyMessage('');
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handleDelete = async (id) => {
    try { await api.delete(`/contact/${id}`); toast.success('Enquiry deleted.'); loadData(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Contact Enquiries</h2>
        <p className="text-sm text-slate-500">Review and respond to submissions from the public Contact page.</p>
      </div>
      {loading ? <Loader /> : (
        <div className="table-shell">
          <table className="erp-table">
            <thead><tr><th>Sender</th><th>Subject</th><th>Status</th><th>Date</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {messages.map((m) => (
                <tr key={m._id}>
                  <td><p className="font-semibold">{m.name}</p><p className="text-xs text-slate-500">{m.email} {m.phone && `• ${m.phone}`}</p></td>
                  <td><p className="font-medium">{m.subject}</p><p className="text-xs text-slate-500 line-clamp-1">{m.message}</p></td>
                  <td><span className={`badge ${getStatusBadgeClass(m.status)}`}>{m.status}</span></td>
                  <td className="text-xs text-slate-500">{formatDateTime(m.createdAt)}</td>
                  <td className="text-right">
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => { setSelected(m); setStatus(m.status); }} className="p-2 text-brand-blue hover:bg-blue-50 rounded-lg"><FiMail /></button>
                      <button onClick={() => handleDelete(m._id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {messages.length === 0 && <tr><td colSpan={5} className="text-center py-8 text-slate-500">No enquiries submitted yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.subject} subtitle={`From ${selected?.name} (${selected?.email})`}>
        {selected && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-800 text-sm">{selected.message}</div>
            <div><label className="label-text">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
                <option>New</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
              </select>
            </div>
            <div><label className="label-text">Optional Email Reply</label><textarea rows={3} value={replyMessage} onChange={(e) => setReplyMessage(e.target.value)} className="input-field" placeholder="Write reply to send via SMTP..." /></div>
            <button type="submit" className="btn-primary w-full">Update Enquiry</button>
          </form>
        )}
      </Modal>
    </div>
  );
}
