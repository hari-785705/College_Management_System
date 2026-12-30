import React, { useEffect, useState } from 'react';
import { FiDownload, FiPrinter } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

export default function ReportsPage() {
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({ department: '', period: 'Monthly', startDate: '', endDate: '', subjectCode: '' });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/departments').then((res) => setDepartments(res.data.data || []));
    fetchReport();
  }, []);

  const fetchReport = async (params = filters) => {
    setLoading(true);
    try {
      const { data } = await api.get('/attendance/report', { params });
      setReport(data);
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  const handleDownloadPdf = async () => {
    try {
      const res = await api.get('/attendance/report/pdf', { params: filters, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `NITM-Attendance-${filters.period}-${Date.now()}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Official PDF Attendance Report downloaded!');
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">PDF Attendance Reports</h2>
          <p className="text-sm text-slate-500">Generate Daily, Weekly, Monthly, Semester, Department, or Subject-wise reports.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="btn-secondary"><FiPrinter /> Print</button>
          <button onClick={handleDownloadPdf} className="btn-primary"><FiDownload /> Download PDF</button>
        </div>
      </div>

      <div className="glass-card p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end no-print">
        <div><label className="label-text">Report Period</label>
          <select value={filters.period} onChange={(e) => setFilters({ ...filters, period: e.target.value })} className="input-field">
            <option>Daily</option><option>Weekly</option><option>Monthly</option><option>Semester</option>
          </select>
        </div>
        <div><label className="label-text">Department</label>
          <select value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })} className="input-field">
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </div>
        <div><label className="label-text">Start Date</label><input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} className="input-field" /></div>
        <div><label className="label-text">End Date</label><input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} className="input-field" /></div>
        <button onClick={() => fetchReport(filters)} className="btn-primary w-full">Apply Filters</button>
      </div>

      {loading ? <Loader /> : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Students" value={report?.summary?.totalStudents || 0} />
            <StatCard label="Classes Held" value={report?.summary?.totalClasses || 0} color="from-brand-purple to-violet-600" />
            <StatCard label="Avg Attendance" value={`${report?.summary?.avgPercentage || 0}%`} color="from-emerald-500 to-teal-600" />
            <StatCard label="Shortage (<75%)" value={report?.summary?.shortageCount || 0} color="from-rose-500 to-red-600" />
          </div>

          <div className="glass-card p-6">
            <h3 className="font-display font-bold mb-4">Attendance Distribution Chart</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={(report?.rows || []).slice(0, 20)}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="rollNumber" fontSize={10} />
                  <YAxis domain={[0, 100]} unit="%" />
                  <Tooltip />
                  <Bar dataKey="percentage" fill="#6D28D9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="table-shell">
            <table className="erp-table">
              <thead><tr><th>Roll No</th><th>Student Name</th><th>Department</th><th>Total</th><th>Present</th><th>Absent</th><th>Percentage</th></tr></thead>
              <tbody>
                {(report?.rows || []).map((r) => (
                  <tr key={r._id}>
                    <td className="font-mono text-xs font-bold">{r.rollNumber}</td>
                    <td>{r.fullName}</td>
                    <td>{r.departmentCode}</td>
                    <td>{r.totalClasses}</td>
                    <td className="text-emerald-600">{r.present}</td>
                    <td className="text-rose-600">{r.absent}</td>
                    <td className={`font-bold ${r.shortage ? 'text-rose-600' : 'text-emerald-600'}`}>{r.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
