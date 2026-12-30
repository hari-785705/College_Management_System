import React, { useEffect, useState } from 'react';
import { FiDownload, FiAward } from 'react-icons/fi';
import api from '../../services/api';
import { getStatusBadgeClass } from '../../utils/formatters';
import { downloadResultPdf } from '../../utils/pdfGenerators';
import Loader from '../../components/Loader';

export default function StudentResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/exams/results').then((res) => setResults(res.data.data || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Examination Results & Grade Cards</h2>

      {results.length === 0 ? (
        <div className="glass-card p-10 text-center text-slate-500">No published examination results available yet.</div>
      ) : (
        results.map((r) => (
          <div key={r._id} className="glass-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-display font-bold flex items-center gap-2 text-navy-900 dark:text-white">
                  <FiAward className="text-brand-purple" /> {r.examination?.title || `Semester ${r.semester} Result`}
                </h3>
                <p className="text-xs text-slate-500">Academic Year {r.academicYear} • Semester {r.semester}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 text-sm px-3 py-1">SGPA: {r.sgpa}</span>
                <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 text-sm px-3 py-1">{r.percentage}%</span>
                <span className={`badge ${getStatusBadgeClass(r.overallStatus)} text-sm px-3 py-1`}>{r.overallStatus}</span>
                <button onClick={() => downloadResultPdf(r)} className="btn-primary py-2 px-4 text-xs"><FiDownload /> PDF Grade Card</button>
              </div>
            </div>

            <div className="table-shell">
              <table className="erp-table">
                <thead><tr><th>Code</th><th>Subject</th><th>Internal</th><th>External</th><th>Practical</th><th>Total</th><th>Credits</th><th>Grade</th><th>Status</th></tr></thead>
                <tbody>
                  {(r.marks || []).map((m, i) => (
                    <tr key={i}>
                      <td className="font-mono text-xs font-bold">{m.subjectCode}</td>
                      <td>{m.subjectName}</td>
                      <td>{m.internalMarks}</td>
                      <td>{m.externalMarks}</td>
                      <td>{m.practicalMarks}</td>
                      <td className="font-bold">{m.totalMarks}/{m.maxTotal}</td>
                      <td>{m.credits}</td>
                      <td className="font-bold text-brand-purple dark:text-sky-300">{m.grade}</td>
                      <td><span className={`badge ${getStatusBadgeClass(m.status)}`}>{m.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
