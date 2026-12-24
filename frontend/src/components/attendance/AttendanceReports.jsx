import { useState } from 'react';
import toast from 'react-hot-toast';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FiBarChart2, FiDownload, FiPercent, FiUserCheck, FiUserX, FiUsers } from 'react-icons/fi';
import { SEMESTERS, YEARS } from '../../constants';
import { attendanceApi, departmentsApi, errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { Spinner } from '../Loader.jsx';

export default function AttendanceReports() {
  const { data: departments } = useFetch(() => departmentsApi.list(), []);
  const [f, setF] = useState({ department: '', year: '', semester: '', subject: '', from: '', to: '' });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const generate = async () => {
    setLoading(true);
    try {
      setReport(await attendanceApi.report(f));
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  const downloadCsv = () => {
    const rows = [['Roll Number', 'Name', 'Total Classes', 'Present', 'Absent', 'Percentage']];
    report.students.forEach((s) => rows.push([s.rollNumber, s.fullName, s.total, s.present, s.absent, `${s.percentage}%`]));
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sum = report?.summary;
  const cards = sum && [
    { label: 'Total Students', value: sum.students, icon: FiUsers },
    { label: 'Present Marks', value: sum.present, icon: FiUserCheck },
    { label: 'Absent Marks', value: sum.absent, icon: FiUserX },
    { label: 'Attendance %', value: `${sum.percentage}%`, icon: FiPercent },
  ];

  return (
    <>
      <div className="glass toolbar">
        <div className="row g-2 align-items-end">
          <div className="col-md-3"><label className="form-label">Department</label>
            <select className="form-select" value={f.department} onChange={(e) => set('department', e.target.value)}>
              <option value="">All departments</option>
              {(departments || []).map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-1"><label className="form-label">Year</label>
            <select className="form-select" value={f.year} onChange={(e) => set('year', e.target.value)}><option value="">All</option>{YEARS.map((y) => <option key={y} value={y}>{y}</option>)}</select>
          </div>
          <div className="col-6 col-md-2"><label className="form-label">Semester</label>
            <select className="form-select" value={f.semester} onChange={(e) => set('semester', e.target.value)}><option value="">All</option>{SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}</select>
          </div>
          <div className="col-md-2"><label className="form-label">Subject</label><input className="form-control" value={f.subject} onChange={(e) => set('subject', e.target.value)} placeholder="Any" /></div>
          <div className="col-6 col-md-2"><label className="form-label">From</label><input type="date" className="form-control" value={f.from} onChange={(e) => set('from', e.target.value)} /></div>
          <div className="col-6 col-md-2"><label className="form-label">To</label><input type="date" className="form-control" value={f.to} onChange={(e) => set('to', e.target.value)} /></div>
          <div className="col-12 text-end"><button className="btn btn-gradient" onClick={generate} disabled={loading}>{loading ? <Spinner /> : <><FiBarChart2 className="me-1" />Generate Report</>}</button></div>
        </div>
      </div>

      {report && (
        sum.sessions === 0 ? (
          <div className="empty-state glass">No attendance has been recorded for these filters.</div>
        ) : (
          <>
            <div className="row g-3 mb-3">
              {cards.map((c) => (
                <div className="col-6 col-lg-3" key={c.label}>
                  <div className="glass stat-card"><div className="icon-bubble"><c.icon /></div><div><div className="value">{c.value}</div><div className="label">{c.label}</div></div></div>
                </div>
              ))}
            </div>

            <div className="row g-3 mb-3">
              <div className="col-lg-6">
                <div className="glass p-3"><h6>Attendance % by Student</h6>
                  <div className="chart-box">
                    <ResponsiveContainer>
                      <BarChart data={report.students}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="rollNumber" tick={{ fontSize: 10 }} hide={report.students.length > 18} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip formatter={(v) => `${v}%`} labelFormatter={(l, p) => p?.[0]?.payload?.fullName || l} />
                        <Bar dataKey="percentage" radius={[6, 6, 0, 0]}>
                          {report.students.map((s) => <Cell key={s.studentId} fill={s.percentage >= 75 ? '#7c3aed' : '#ef4444'} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <small className="text-muted">Red bars are below the 75% requirement.</small>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="glass p-3"><h6>Day-wise Attendance Trend</h6>
                  <div className="chart-box">
                    <ResponsiveContainer>
                      <LineChart data={report.trend}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip formatter={(v) => `${v}%`} />
                        <Line type="monotone" dataKey="percentage" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass overflow-hidden">
              <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
                <h6 className="mb-0">Student-wise Report ({sum.sessions} class sessions)</h6>
                <button className="btn btn-soft btn-sm" onClick={downloadCsv}><FiDownload className="me-1" />Download CSV</button>
              </div>
              <div className="table-responsive">
                <table className="table table-glass align-middle">
                  <thead><tr><th>Roll No</th><th>Name</th><th>Classes</th><th>Present</th><th>Absent</th><th>Percentage</th></tr></thead>
                  <tbody>
                    {report.students.map((s) => (
                      <tr key={s.studentId}>
                        <td>{s.rollNumber}</td><td>{s.fullName}</td><td>{s.total}</td>
                        <td className="text-success fw-semibold">{s.present}</td><td className="text-danger fw-semibold">{s.absent}</td>
                        <td><span className={`badge-soft ${s.percentage >= 75 ? 'badge-green' : 'badge-red'}`}>{s.percentage}%</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
