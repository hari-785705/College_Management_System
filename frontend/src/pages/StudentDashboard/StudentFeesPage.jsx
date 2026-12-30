import React, { useEffect, useState } from 'react';
import { FiCreditCard, FiDownload, FiShield, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { formatDate, formatINR, getStatusBadgeClass } from '../../utils/formatters';
import { downloadPaymentReceiptPdf } from '../../utils/pdfGenerators';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';

export default function StudentFeesPage() {
  const [fees, setFees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payModal, setPayModal] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [method, setMethod] = useState('UPI');
  const [processing, setProcessing] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fRes, pRes, cRes] = await Promise.all([api.get('/fees'), api.get('/fees/payments'), api.get('/fees/config')]);
      setFees(fRes.data.data || []);
      setPayments(pRes.data.data || []);
      setConfig(cRes.data);
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const openPay = (fee) => {
    setPayModal(fee);
    setPayAmount(String(fee.pendingAmount));
    setMethod('UPI');
  };

  const handlePayNow = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      // 1. Create order on backend
      const { data: orderData } = await api.post('/fees/order', {
        feeId: payModal._id,
        amount: Number(payAmount),
        paymentMethod: method,
      });

      if (orderData.mode === 'test_simulation' && orderData.testPayload) {
        // 2. Verify HMAC-SHA256 signature strictly on backend before crediting
        const { data: verifyRes } = await api.post('/fees/verify', {
          ...orderData.testPayload,
          paymentMethod: method,
        });
        toast.success(verifyRes.message);
        setPayModal(null);
        loadData();
      } else {
        toast.info('Live Razorpay order created. Load Razorpay Checkout JS SDK to complete payment.');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Fee Payments & Receipts (INR ₹)</h2>
          <p className="text-sm text-slate-500">All payments are verified server-side with HMAC-SHA256 before updating your ledger.</p>
        </div>
        <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 px-3 py-1.5">
          <FiShield /> {config?.mode === 'live' ? 'Razorpay Live Gateway' : 'Test Mode (HMAC Verified)'}
        </span>
      </div>

      {/* Semester Fee Cards */}
      <div className="space-y-4">
        {fees.map((f) => (
          <div key={f._id} className="glass-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display font-bold text-lg text-navy-900 dark:text-white">Semester {f.semester} — {f.academicYear}</h3>
                <p className="text-xs text-slate-500">Due Date: {formatDate(f.dueDate)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge ${getStatusBadgeClass(f.status)} px-3 py-1`}>{f.status}</span>
                {f.pendingAmount > 0 && (
                  <button onClick={() => openPay(f)} className="btn-primary py-2 px-5"><FiCreditCard /> Pay {formatINR(f.pendingAmount)}</button>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
              {(f.categories || []).map((c, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800/80 text-xs">
                  <span className="text-slate-500 block">{c.category}</span>
                  <strong className="text-sm text-navy-900 dark:text-white">{formatINR(c.amount)}</strong>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-6 pt-3 border-t border-slate-200 dark:border-white/10 text-sm">
              <span>Total: <strong>{formatINR(f.totalAmount)}</strong></span>
              <span className="text-emerald-600">Paid: <strong>{formatINR(f.paidAmount)}</strong></span>
              <span className="text-rose-600">Pending: <strong>{formatINR(f.pendingAmount)}</strong></span>
            </div>
          </div>
        ))}
        {fees.length === 0 && <div className="glass-card p-10 text-center text-slate-500">No semester fees assigned yet.</div>}
      </div>

      {/* Payment History */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-lg text-navy-900 dark:text-white">Payment History & PDF Receipts</h3>
        <div className="table-shell">
          <table className="erp-table">
            <thead><tr><th>Receipt #</th><th>Transaction ID</th><th>Amount</th><th>Method</th><th>Date</th><th>Status</th><th className="text-right">Receipt</th></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="font-mono text-xs font-bold">{p.receiptNumber}</td>
                  <td className="font-mono text-xs text-slate-500">{p.transactionId || '—'}</td>
                  <td className="font-bold text-emerald-600">{formatINR(p.amount)}</td>
                  <td>{p.paymentMethod}</td>
                  <td className="text-xs">{formatDate(p.paidAt || p.createdAt)}</td>
                  <td><span className={`badge ${getStatusBadgeClass(p.status)}`}>{p.status}</span></td>
                  <td className="text-right">
                    <button onClick={() => downloadPaymentReceiptPdf(p)} className="btn-secondary py-1 px-3 text-xs"><FiDownload /> PDF</button>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-slate-500">No payments recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!payModal} onClose={() => setPayModal(null)} title="Pay Semester Fees (INR)" subtitle={`Semester ${payModal?.semester} • Pending: ${formatINR(payModal?.pendingAmount)}`}>
        <form onSubmit={handlePayNow} className="space-y-4">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-xs text-blue-800 dark:text-sky-200 flex items-start gap-2">
            <FiCheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>Never enter card numbers or CVV here. In test mode, this initiates a real backend order and verifies its HMAC-SHA256 signature on the server.</p>
          </div>
          <div><label className="label-text">Amount to Pay (₹)</label><input type="number" required min={1} max={payModal?.pendingAmount} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="input-field" /></div>
          <div><label className="label-text">Payment Method</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)} className="input-field">
              <option>UPI</option><option>Net Banking</option><option>Razorpay Checkout</option>
            </select>
          </div>
          <button type="submit" disabled={processing} className="btn-primary w-full py-3">
            {processing ? 'Verifying with Server...' : `Confirm & Pay ${formatINR(payAmount)}`}
          </button>
        </form>
      </Modal>
    </div>
  );
}
