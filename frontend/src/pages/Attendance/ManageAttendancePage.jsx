import React, { useEffect, useState } from 'react';
import { FiCheck, FiX, FiDownload, FiAlertTriangle, FiClock } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

export default function ManageAttendancePage() {
  const { user } = useAuth();
  const isFaculty = user?.role === 'faculty';
  const [tab, setTab] = useState('mark');
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({
    department: isFaculty ? (user.profile?.assignedClasses?.[0]?.department || user.profile?.department?._id || '') : '',
    year: 2,
    semester: 3,
    section: 'A',
    subjectCode: isFaculty ? (user.profile?.assignedClasses?.[0]?.subjectCode || '') : 'CS301',
    subjectName: isFaculty ? (user.profile?.assignedClasses?.[0]?.subjectName || '') : 'Data Structures & Algorithms',
    date: new Date().toISOString().slice(0, 10),
  });
  const [roster, setRoster] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState([]);
  const [report, setReport] = useState({ rows: [], summary: {} });

  useEffect(() => {
    api.get('/departments').then((res) => {
      const list = res.data.data || [];
      setDepartments(list);
      if (!filters.department && list.length) {
        setFilters((f) => ({ ...f, department: list[0]._id }));
      }
    });
  }, []);

  const loadRoster = async () => {
    if (!filters.department || !filters.subjectCode) return toast.error('Select department and subject code.');
    setLoadingRoster(true);
    try {
      const { data } = await api.get('/attendance/roster', { params: filters });
      setRoster(data.students || []);
      const init = {};
      (data.students || []).forEach((s) => {
        const prev = data.existingSheet?.records?.find((r) => String(r.student) === String(s._id));
        init[s._id] = prev ? prev.status : 'Present';
      });
      setStatuses(init);
      if (data.existingSheet) toast.info('Existing attendance sheet loaded for editing.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoadingRoster(false);
    }
  };

  const loadHistoryAndReport = async () => {
    try {
      const [hRes, rRes] = await Promise.all([
        api.get('/attendance/history', { params: { department: filters.department } }),
        api.get('/attendance/report', { params: { department: filters.department } }),
      ]);
      setHistory(hRes.data.data || []);
      setReport(rRes.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => {
    if (tab !== 'mark') loadHistoryAndReport();
  }, [tab]);

  const handleSave = async () => {
    if (roster.length === 0) return toast.error('Load student roster first.');
    setSaving(true);
    try {
      const records = roster.map((s) => ({ student: s._id, status: statuses[s._id] || 'Present' }));
      const { data } = await api.post('/attendance/mark', { ...filters, year: Number(filters.year), semester: Number(filters.semester), records });
      toast.success(`${data.message}${data.alertsTriggered ? ` (${data.alertsTriggered} shortage alert(s) triggered)` : ''}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const downloadPdf = async () => {
    try {
      const res = await api.get('/attendance/report/pdf', {
        params: { department: filters.department, period: 'Department Summary' },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance-report-${Date.now()}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Attendance PDF downloaded!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const presentCount = roster.filter((s) => statuses[s._id] === 'Present').length;
  const absentCount = roster.filter((s) => statuses[s._id] === 'Absent').length;
  const pct = roster.length ? ((presentCount / roster.length) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Attendance Management</h2>
          <p className="text-sm text-slate-500">Mark daily attendance, track shortage alerts, and export official PDF reports.</p>
        </div>
        <button onClick={downloadPdf} className="btn-secondary"><FiDownload /> Export PDF Report</button>
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-white/10 pb-2">
        {[['mark', 'Mark Attendance'], ['history', 'Attendance History'], ['reports', 'Shortage & Analytics']].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${tab === k ? 'btn-primary' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'mark' && (
        <div className="space-y-5">
          <div className="glass-card p-5 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div className="lg:col-span-2">
              <label className="label-text">Department</label>
              <select value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })} className="input-field">
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div><label className="label-text">Year / Sem</label>
              <div className="flex gap-2">
                <input type="number" min={1} max={4} value={filters.year} onChange={(e) => setFilters({ ...filters, year: e.target.value })} className="input-field" />
                <input type="number" min={1} max={8} value={filters.semester} onChange={(e) => setFilters({ ...filters, semester: e.target.value })} className="input-field" />
              </div>
            </div>
            <div><label className="label-text">Subject Code</label><input value={filters.subjectCode} onChange={(e) => setFilters({ ...filters, subjectCode: e.target.value.toUpperCase() })} className="input-field" /></div>
            <div><label className="label-text">Date</label><input type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} className="input-field" /></div>
            <button onClick={loadRoster} className="btn-primary w-full">Load Roster</button>
          </div>

          {isFaculty && user.profile?.assignedClasses?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-semibold text-slate-500 self-center">My Assigned Classes:</span>
              {user.profile.assignedClasses.map((c, idx) => (
                <button
                  key={idx}
                  onClick={() => setFilters({ ...filters, department: c.department?._id || c.department, year: c.year, semester: c.semester, section: c.section || 'A', subjectCode: c.subjectCode, subjectName: c.subjectName })}
                  className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 cursor-pointer hover:brightness-95"
                >
                  {c.subjectCode} (Yr {c.year}/S{c.semester})
                </button>
              ))}
            </div>
          )}

          {roster.length > 0 && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Students" value={roster.length} color="from-navy-800 to-brand-blue" />
                <StatCard icon={FiCheck} label="Present" value={presentCount} color="from-emerald-500 to-teal-600" />
                <StatCard icon={FiX} label="Absent" value={absentCount} color="from-rose-500 to-red-600" />
                <StatCard label="Session %" value={`${pct}%`} color="from-brand-purple to-violet-600" />
              </div>

              <div className="table-shell">
                <div className="p-4 flex flex-wrap justify-between items-center gap-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex gap-2">
                    <button onClick={() => setStatuses(Object.fromEntries(roster.map((s) => [s._id, 'Present'])))} className="btn-secondary py-1.5 px-3 text-xs">Mark All Present</button>
                    <button onClick={() => setStatuses(Object.fromEntries(roster.map((s) => [s._id, 'Absent'])))} className="btn-secondary py-1.5 px-3 text-xs">Mark All Absent</button>
                  </div>
                  <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Attendance'}</button>
                </div>
                <table className="erp-table">
                  <thead><tr><th>Roll No</th><th>Student Name</th><th>Status</th></tr></thead>
                  <tbody>
                    {roster.map((s) => (
                      <tr key={s._id}>
                        <td className="font-mono text-xs font-bold">{s.rollNumber}</td>
                        <td className="font-medium">{s.fullName}</td>
                        <td>
                          <div className="flex gap-2">
                            {['Present', 'Absent', 'Late'].map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => setStatuses({ ...statuses, [s._id]: st })}
                                className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                                  statuses[s._id] === st
                                    ? st === 'Present' ? 'bg-emerald-600 text-white border-emerald-600'
                                      : st === 'Absent' ? 'bg-rose-600 text-white border-rose-600'
                                      : 'bg-amber-500 text-white border-amber-500'
                                    : 'border-slate-300 dark:border-white/15 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {loadingRoster && <Loader />}
        </div>
      )}

      {tab === 'history' && (
        <div className="table-shell">
          <table className="erp-table">
            <thead><tr><th>Date</th><th>Dept</th><th>Subject</th><th>Present / Total</th><th>%</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h._id}>
                  <td className="flex items-center gap-1.5"><FiClock className="text-slate-400" /> {formatDate(h.date)}</td>
                  <td>{h.department?.code} (S{h.semester})</td>
                  <td><strong>{h.subjectCode}</strong> — {h.subjectName}</td>
                  <td>{h.presentCount} / {h.totalStudents}</td>
                  <td><span className={`badge ${h.percentage < 75 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>{h.percentage}%</span></td>
                </tr>
              ))}
              {history.length === 0 && <tr><td colSpan={5} className="text-center py-8 text-slate-500">No attendance history yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Students Tracked" value={report.summary?.totalStudents || 0} />
            <StatCard label="Classes Held" value={report.summary?.totalClasses || 0} color="from-brand-purple to-violet-600" />
            <StatCard label="Average Attendance" value={`${report.summary?.avgPercentage || 0}%`} color="from-emerald-500 to-teal-600" />
            <StatCard icon={FiAlertTriangle} label="Shortage (<75%)" value={report.summary?.shortageCount || 0} color="from-rose-500 to-red-600" />
          </div>

          <div className="glass-card p-6">
            <h3 className="font-display font-bold mb-4">Student Attendance Percentage Chart</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={(report.rows || []).slice(0, 15)}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="rollNumber" fontSize={11} />
                  <YAxis domain={[0, 100]} unit="%" />
                  <Tooltip />
                  <Bar dataKey="percentage" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="table-shell">
            <table className="erp-table">
              <thead><tr><th>Roll No</th><th>Student</th><th>Dept</th><th>Classes</th><th>Present</th><th>Absent</th><th>%</th><th>Alert</th></tr></thead>
              <tbody>
                {(report.rows || []).map((r) => (
                  <tr key={r._id}>
                    <td className="font-mono text-xs font-bold">{r.rollNumber}</td>
                    <td>{r.fullName}</td>
                    <td>{r.departmentCode}</td>
                    <td>{r.totalClasses}</td>
                    <td className="text-emerald-600 font-semibold">{r.present}</td>
                    <td className="text-rose-600 font-semibold">{r.absent}</td>
                    <td className="font-bold">{r.percentage}%</td>
                    <td><span className={`badge ${getStatusBadgeClass(r.shortage ? 'Fail' : 'Pass')}`}>{r.shortage ? 'Shortage' : 'Good'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
