import React, { useEffect, useState } from 'react';
import { FiDownload, FiPrinter, FiCheckCircle } from 'react-icons/fi';
import api, { getAssetUrl } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { downloadIdCardPdf } from '../../utils/pdfGenerators';
import Loader from '../../components/Loader';

export default function StudentIdCardPage() {
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/id-cards/me')
      .then((res) => setCard({ ...res.data.data, student: res.data.student }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (!card) return <div className="glass-card p-10 text-center text-slate-500">ID card not available yet.</div>;
  const st = card.student || {};

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">My Digital Student ID Card</h2>
          <p className="text-sm text-slate-500">QR code encodes a secure verification link only — no private data exposed.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="btn-secondary"><FiPrinter /> Print</button>
          <button onClick={() => downloadIdCardPdf(card)} className="btn-primary"><FiDownload /> Download PDF</button>
        </div>
      </div>

      <div className="rounded-3xl overflow-hidden bg-white dark:bg-navy-900 border-2 border-navy-900/20 dark:border-white/15 shadow-2xl">
        <div className="bg-brand-gradient text-white px-6 py-5 flex justify-between items-center">
          <div>
            <p className="font-display font-extrabold text-lg tracking-wide">NEXORA INSTITUTE OF TECHNOLOGY</p>
            <p className="text-xs text-sky-200 tracking-wider">OFFICIAL STUDENT IDENTITY CARD • {card.academicYear}</p>
          </div>
          <span className="badge bg-emerald-400/20 text-emerald-200 border border-emerald-300/30"><FiCheckCircle /> Active</span>
        </div>

        <div className="p-6 flex flex-col sm:flex-row gap-6 items-center">
          <div className="w-28 h-32 rounded-2xl bg-slate-100 dark:bg-navy-800 border-2 border-slate-200 dark:border-white/10 flex items-center justify-center font-display font-extrabold text-3xl text-navy-900 dark:text-white shrink-0 overflow-hidden">
            {st.photo ? <img src={getAssetUrl(st.photo)} alt={st.fullName} className="w-full h-full object-cover" /> : (st.fullName || 'S').slice(0, 2).toUpperCase()}
          </div>

          <div className="flex-1 space-y-1.5 text-sm">
            <h3 className="text-2xl font-display font-bold text-navy-900 dark:text-white">{st.fullName}</h3>
            <p className="font-mono font-bold text-brand-purple dark:text-sky-300">{st.rollNumber}</p>
            <p className="text-slate-600 dark:text-slate-300">Student ID: <strong>{st.studentId}</strong></p>
            <p className="text-slate-600 dark:text-slate-300">Department: <strong>{st.department?.name}</strong></p>
            <p className="text-slate-600 dark:text-slate-300">Blood Group: <strong>{card.bloodGroup || st.bloodGroup || 'N/A'}</strong></p>
            <p className="text-slate-600 dark:text-slate-300">Valid Until: <strong>{formatDate(card.validUntil)}</strong></p>
          </div>

          {card.qrDataUrl && (
            <div className="text-center shrink-0">
              <img src={card.qrDataUrl} alt="Verification QR" className="w-28 h-28 rounded-xl border border-slate-200 bg-white p-1.5 shadow" />
              <a href={card.qrPayloadUrl} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-brand-purple dark:text-sky-300 hover:underline mt-1 block">
                Open Verify URL ↗
              </a>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 dark:bg-navy-800/80 border-t border-slate-200 dark:border-white/10 flex flex-wrap justify-between text-xs text-slate-500">
          <span className="font-mono">{card.cardNumber}</span>
          <span>Knowledge Corridor, HITEC City, Hyderabad 500081</span>
        </div>
      </div>
    </div>
  );
}
