import React, { useEffect, useState } from 'react';
import { FiPlus, FiBell, FiDownload, FiDollarSign, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { FEE_CATEGORIES, formatDate, formatINR, getStatusBadgeClass } from '../../utils/formatters';
import { downloadPaymentReceiptPdf } from '../../utils/pdfGenerators';
import StatCard from '../../components/StatCard';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';

export default function ManageFeesPage() {
  const [tab, setTab] = useState('fees');
  const [fees, setFees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [totals, setTotals] = useState({ total: 0, collected: 0, pending: 0 });
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [offlineTarget, setOfflineTarget] = useState(null);
  const [bulkForm, setBulkForm] = useState({
    department: '', semester: 3, academicYear: '2026-2027', dueDate: '2027-01-31',
    tuition: 55000, lab: 6500, exam: 2500, library: 1500,
  });
  const [payForm, setPayForm] = useState({ amount: '', paymentMethod: 'Bank Transfer', transactionId: '', notes: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [fRes, pRes, dRes] = await Promise.all([api.get('/fees'), api.get('/fees/payments'), api.get('/departments')]);
      setFees(fRes.data.data || []);
      setTotals(fRes.data.totals || { total: 0, collected: 0, pending: 0 });
      setPayments(pRes.data.data || []);
      setDepartments(dRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleBulkAssign = async (e) => {
    e.preventDefault();
    try {
      const categories = [
        { category: FEE_CATEGORIES[0], amount: Number(bulkForm.tuition) },
        { category: FEE_CATEGORIES[2], amount: Number(bulkForm.lab) },
        { category: FEE_CATEGORIES[1], amount: Number(bulkForm.exam) },
        { category: FEE_CATEGORIES[3], amount: Number(bulkForm.library) },
      ].filter((c) => c.amount > 0);
      const { data } = await api.post('/fees/bulk', {
        department: bulkForm.department || undefined,
        semester: Number(bulkForm.semester),
        academicYear: bulkForm.academicYear,
        dueDate: bulkForm.dueDate,
        categories,
      });
      toast.success(data.message);
      setBulkOpen(false);
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handleOfflinePayment = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/fees/offline-payment', { feeId: offlineTarget._id, ...payForm, amount: Number(payForm.amount) });
      toast.success(data.message);
      setOfflineTarget(null);
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const sendReminder = async (feeId) => {
    try {
      const { data } = await api.post(`/fees/${feeId}/remind`);
      toast.success(data.message);
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Fee Management (INR ₹)</h2>
          <p className="text-sm text-slate-500">Assign semester fees, record payments, trigger reminders & download receipts.</p>
        </div>
        <button onClick={() => setBulkOpen(true)} className="btn-primary"><FiPlus /> Bulk Assign Fees</button>
      </div>

      <div className="grid sm:grid-cols-3 gap-5">
        <StatCard icon={FiDollarSign} label="Total Assigned" value={formatINR(totals.total)} />
        <StatCard icon={FiCheckCircle} label="Total Collected" value={formatINR(totals.collected)} color="from-emerald-500 to-teal-600" />
        <StatCard icon={FiAlertCircle} label="Pending Fees" value={formatINR(totals.pending)} color="from-amber-500 to-orange-600" />
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTab('fees')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'fees' ? 'btn-primary' : 'btn-secondary'}`}>Student Fee Ledgers</button>
        <button onClick={() => setTab('payments')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'payments' ? 'btn-primary' : 'btn-secondary'}`}>Payment History</button>
      </div>

      {loading ? <Loader /> : tab === 'fees' ? (
        <div className="table-shell">
          <table className="erp-table">
            <thead><tr><th>Student</th><th>Sem / Year</th><th>Total</th><th>Paid</th><th>Pending</th><th>Due</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f._id}>
                  <td><p className="font-semibold">{f.student?.fullName}</p><p className="text-xs font-mono text-slate-500">{f.student?.rollNumber}</p></td>
                  <td>Sem {f.semester} ({f.academicYear})</td>
                  <td className="font-semibold">{formatINR(f.totalAmount)}</td>
                  <td className="text-emerald-600 font-semibold">{formatINR(f.paidAmount)}</td>
                  <td className="text-rose-600 font-semibold">{formatINR(f.pendingAmount)}</td>
                  <td className="text-xs">{formatDate(f.dueDate)}</td>
                  <td><span className={`badge ${getStatusBadgeClass(f.status)}`}>{f.status}</span></td>
                  <td className="text-right">
                    {f.pendingAmount > 0 && (
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => { setOfflineTarget(f); setPayForm({ amount: f.pendingAmount, paymentMethod: 'Bank Transfer', transactionId: '', notes: '' }); }} className="btn-secondary py-1 px-2.5 text-xs">Record Pay</button>
                        <button onClick={() => sendReminder(f._id)} title="Send Reminder" className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"><FiBell /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-shell">
          <table className="erp-table">
            <thead><tr><th>Receipt</th><th>Student</th><th>Amount</th><th>Method</th><th>Gateway</th><th>Date</th><th>Status</th><th className="text-right">PDF</th></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="font-mono text-xs font-bold">{p.receiptNumber}</td>
                  <td>{p.student?.fullName}<p className="text-xs text-slate-500">{p.student?.rollNumber}</p></td>
                  <td className="font-bold text-emerald-600">{formatINR(p.amount)}</td>
                  <td>{p.paymentMethod}</td>
                  <td className="text-xs uppercase">{p.gateway}</td>
                  <td className="text-xs">{formatDate(p.paidAt || p.createdAt)}</td>
                  <td><span className={`badge ${getStatusBadgeClass(p.status)}`}>{p.status}</span></td>
                  <td className="text-right">
                    <button onClick={() => downloadPaymentReceiptPdf(p)} className="p-2 rounded-lg text-brand-purple hover:bg-purple-50"><FiDownload /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={bulkOpen} onClose={() => setBulkOpen(false)} title="Bulk Assign Semester Fees (INR)">
        <form onSubmit={handleBulkAssign} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Department (optional)</label>
              <select value={bulkForm.department} onChange={(e) => setBulkForm({ ...bulkForm, department: e.target.value })} className="input-field">
                <option value="">All Departments</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div><label className="label-text">Semester</label><input type="number" min={1} max={8} value={bulkForm.semester} onChange={(e) => setBulkForm({ ...bulkForm, semester: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Academic Year</label><input value={bulkForm.academicYear} onChange={(e) => setBulkForm({ ...bulkForm, academicYear: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Due Date</label><input type="date" value={bulkForm.dueDate} onChange={(e) => setBulkForm({ ...bulkForm, dueDate: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label-text">Tuition (₹)</label><input type="number" value={bulkForm.tuition} onChange={(e) => setBulkForm({ ...bulkForm, tuition: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Lab (₹)</label><input type="number" value={bulkForm.lab} onChange={(e) => setBulkForm({ ...bulkForm, lab: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Exam (₹)</label><input type="number" value={bulkForm.exam} onChange={(e) => setBulkForm({ ...bulkForm, exam: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Library (₹)</label><input type="number" value={bulkForm.library} onChange={(e) => setBulkForm({ ...bulkForm, library: e.target.value })} className="input-field" /></div>
          </div>
          <button type="submit" className="btn-primary w-full">Assign Fees to Students</button>
        </form>
      </Modal>

      <Modal isOpen={!!offlineTarget} onClose={() => setOfflineTarget(null)} title="Record Offline Payment" subtitle={`${offlineTarget?.student?.fullName} • Pending: ${formatINR(offlineTarget?.pendingAmount)}`}>
        <form onSubmit={handleOfflinePayment} className="space-y-4">
          <div><label className="label-text">Amount (₹)</label><input type="number" required min={1} max={offlineTarget?.pendingAmount} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className="input-field" /></div>
          <div><label className="label-text">Payment Method</label>
            <select value={payForm.paymentMethod} onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })} className="input-field">
              <option>Bank Transfer</option><option>Cash</option><option>Demand Draft</option><option>UPI</option>
            </select>
          </div>
          <div><label className="label-text">Reference / Transaction ID</label><input value={payForm.transactionId} onChange={(e) => setPayForm({ ...payForm, transactionId: e.target.value })} className="input-field" /></div>
          <button type="submit" className="btn-primary w-full">Confirm & Record Receipt</button>
        </form>
      </Modal>
    </div>
  );
}
