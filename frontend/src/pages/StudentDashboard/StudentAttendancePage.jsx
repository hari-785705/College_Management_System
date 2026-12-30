import React, { useEffect, useState } from 'react';
import { FiAlertTriangle, FiCheckCircle, FiCalendar } from 'react-icons/fi';
import api from '../../services/api';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

export default function StudentAttendancePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/attendance/me').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  const s = data?.summary || {};

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">My Attendance</h2>

      {s.shortage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 text-rose-700 dark:text-rose-300 text-sm flex items-center gap-3">
          <FiAlertTriangle className="w-5 h-5 shrink-0" />
          <span>Attendance Shortage Alert: You are currently at <strong>{s.percentage}%</strong> (minimum required is 75%).</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiCalendar} label="Total Classes" value={s.totalClasses || 0} />
        <StatCard icon={FiCheckCircle} label="Present" value={s.present || 0} color="from-emerald-500 to-teal-600" />
        <StatCard icon={FiAlertTriangle} label="Absent" value={s.absent || 0} color="from-rose-500 to-red-600" />
        <StatCard label="Overall %" value={`${s.percentage || 0}%`} color="from-brand-purple to-violet-600" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(s.subjects || []).map((sub) => (
          <div key={sub.subjectCode} className="glass-card p-5">
            <div className="flex justify-between items-center mb-2">
              <span className="font-mono text-xs font-bold text-brand-purple dark:text-sky-300">{sub.subjectCode}</span>
              <span className={`badge ${sub.percentage < 75 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>{sub.percentage}%</span>
            </div>
            <p className="font-bold text-sm">{sub.subjectName}</p>
            <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div className={`h-full ${sub.percentage < 75 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, sub.percentage)}%` }} />
            </div>
            <p className="text-xs text-slate-500 mt-1.5">{sub.present} attended out of {sub.total} sessions</p>
          </div>
        ))}
      </div>

      <div className="table-shell">
        <table className="erp-table">
          <thead><tr><th>Date</th><th>Subject</th><th>Status</th></tr></thead>
          <tbody>
            {(data?.recentRecords || []).map((r, i) => (
              <tr key={i}>
                <td>{formatDate(r.date)}</td>
                <td><strong>{r.subjectCode}</strong> — {r.subjectName}</td>
                <td><span className={`badge ${getStatusBadgeClass(r.status)}`}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
