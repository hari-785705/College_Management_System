import React, { useEffect, useState } from 'react';
import { FiDownload, FiRefreshCw, FiPrinter } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage, getAssetUrl } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { downloadIdCardPdf, downloadBulkIdCardsPdf } from '../../utils/pdfGenerators';
import Loader from '../../components/Loader';

export default function ManageIdCardsPage() {
  const [cards, setCards] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [dept, setDept] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cRes, dRes] = await Promise.all([api.get('/id-cards', { params: dept ? { department: dept } : {} }), api.get('/departments')]);
      setCards(cRes.data.data || []);
      setDepartments(dRes.data.data || []);
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [dept]);

  const handleBulkGenerate = async () => {
    try {
      const { data } = await api.post('/id-cards/bulk-generate', { department: dept || undefined });
      toast.success(data.message);
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Student ID Cards & QR Codes</h2>
          <p className="text-sm text-slate-500">Each QR code links to a secure verification URL without exposing confidential data.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={dept} onChange={(e) => setDept(e.target.value)} className="input-field w-44">
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.code}</option>)}
          </select>
          <button onClick={handleBulkGenerate} className="btn-secondary"><FiRefreshCw /> Bulk Refresh</button>
          <button onClick={() => downloadBulkIdCardsPdf(cards)} className="btn-primary"><FiDownload /> Bulk PDF ({cards.length})</button>
          <button onClick={() => window.print()} className="btn-secondary"><FiPrinter /> Print</button>
        </div>
      </div>

      {loading ? <Loader /> : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {cards.map((card) => {
            const st = card.student || {};
            return (
              <div key={card._id} className="rounded-2xl overflow-hidden bg-white dark:bg-navy-900 border-2 border-navy-900/20 dark:border-white/15 shadow-glass">
                <div className="bg-brand-gradient text-white px-4 py-3 flex justify-between items-center">
                  <div>
                    <p className="font-display font-bold text-xs tracking-wide">NEXORA INSTITUTE OF TECHNOLOGY</p>
                    <p className="text-[10px] text-sky-200">STUDENT IDENTITY CARD • {card.academicYear}</p>
                  </div>
                  <span className="badge bg-white/15 text-white text-[10px]">{st.department?.code}</span>
                </div>
                <div className="p-4 flex gap-3 items-center">
                  <div className="w-16 h-20 rounded-xl bg-slate-100 dark:bg-navy-800 border border-slate-300 dark:border-white/10 flex items-center justify-center font-display font-bold text-lg text-navy-900 dark:text-white shrink-0 overflow-hidden">
                    {st.photo ? <img src={getAssetUrl(st.photo)} alt="" className="w-full h-full object-cover" /> : (st.fullName || 'S').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0 text-xs space-y-0.5">
                    <p className="font-bold text-sm text-navy-900 dark:text-white truncate">{st.fullName}</p>
                    <p className="font-mono text-brand-purple dark:text-sky-300 font-bold">{st.rollNumber}</p>
                    <p className="text-slate-500">ID: {st.studentId}</p>
                    <p className="text-slate-500">Blood: {card.bloodGroup || st.bloodGroup || 'N/A'}</p>
                    <p className="text-slate-500">Valid: {formatDate(card.validUntil)}</p>
                  </div>
                  {card.qrDataUrl && (
                    <a href={card.qrPayloadUrl} target="_blank" rel="noreferrer" title="Test QR Verification Link" className="shrink-0 text-center">
                      <img src={card.qrDataUrl} alt="QR" className="w-16 h-16 rounded-lg border border-slate-200 bg-white p-0.5" />
                      <span className="text-[9px] text-slate-400">Verify QR</span>
                    </a>
                  )}
                </div>
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-navy-800/70 flex justify-between items-center text-[11px] no-print">
                  <span className="font-mono text-slate-500">{card.cardNumber}</span>
                  <button onClick={() => downloadIdCardPdf(card)} className="text-brand-purple dark:text-sky-300 font-semibold inline-flex items-center gap-1 hover:underline">
                    <FiDownload /> Download PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
