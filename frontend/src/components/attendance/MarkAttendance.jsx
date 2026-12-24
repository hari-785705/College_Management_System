import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { FiCheckCircle, FiPercent, FiSave, FiSearch, FiUserCheck, FiUserX, FiUsers } from 'react-icons/fi';
import { SEMESTERS, YEARS, avatarFor, todayStr } from '../../constants';
import { attendanceApi, departmentsApi, errMsg, studentsApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import Loader, { Spinner } from '../Loader.jsx';

export default function MarkAttendance() {
  const { data: departments } = useFetch(() => departmentsApi.list(), []);
  const [f, setF] = useState({ department: '', year: '1', semester: '1', subject: '', date: todayStr() });
  const [students, setStudents] = useState(null);
  const [status, setStatus] = useState({});
  const [existing, setExisting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const load = async () => {
    if (!f.department) return toast.error('Please select a department');
    if (!f.subject.trim()) return toast.error('Please enter the subject');
    setLoading(true);
    try {
      const [list, session] = await Promise.all([
        studentsApi.list({ department: f.department, year: f.year, semester: f.semester }),
        attendanceApi.session(f),
      ]);
      const map = {};
      list.forEach((s) => { map[s._id] = 'Present'; });
      if (session) session.records.forEach((r) => { if (map[r.student] !== undefined) map[r.student] = r.status; });
      setStudents(list);
      setStatus(map);
      setExisting(!!session);
      if (!list.length) toast('No students found for this class', { icon: 'ℹ️' });
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  const markAll = (value) => setStatus(Object.fromEntries((students || []).map((s) => [s._id, value])));

  const stats = useMemo(() => {
    const total = students?.length || 0;
    const present = Object.values(status).filter((v) => v === 'Present').length;
    return { total, present, absent: total - present, pct: total ? Math.round((present / total) * 1000) / 10 : 0 };
  }, [students, status]);

  const save = async () => {
    if (!students?.length) return;
    setSaving(true);
    try {
      const res = await attendanceApi.save({ ...f, records: students.map((s) => ({ student: s._id, status: status[s._id] })) });
      toast.success(res.message);
      setExisting(true);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const cards = [
    { label: 'Total Students', value: stats.total, icon: FiUsers },
    { label: 'Present Students', value: stats.present, icon: FiUserCheck },
    { label: 'Absent Students', value: stats.absent, icon: FiUserX },
    { label: 'Attendance %', value: `${stats.pct}%`, icon: FiPercent },
  ];

  return (
    <>
      <div className="glass toolbar">
        <div className="row g-2 align-items-end">
          <div className="col-md-3"><label className="form-label">Department</label>
            <select className="form-select" value={f.department} onChange={(e) => set('department', e.target.value)}>
              <option value="">Select department</option>
              {(departments || []).map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-1"><label className="form-label">Year</label>
            <select className="form-select" value={f.year} onChange={(e) => set('year', e.target.value)}>{YEARS.map((y) => <option key={y} value={y}>{y}</option>)}</select>
          </div>
          <div className="col-6 col-md-2"><label className="form-label">Semester</label>
            <select className="form-select" value={f.semester} onChange={(e) => set('semester', e.target.value)}>{SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}</select>
          </div>
          <div className="col-md-2"><label className="form-label">Subject</label>
            <input className="form-control" placeholder="e.g. Data Structures" value={f.subject} onChange={(e) => set('subject', e.target.value)} />
          </div>
          <div className="col-md-2"><label className="form-label">Date</label>
            <input type="date" className="form-control" max={todayStr()} value={f.date} onChange={(e) => set('date', e.target.value)} />
          </div>
          <div className="col-md-2"><button className="btn btn-gradient w-100" onClick={load} disabled={loading}>{loading ? <Spinner /> : <><FiSearch className="me-1" />Load</>}</button></div>
        </div>
      </div>

      {loading && <Loader text="Loading students..." />}

      {students && !loading && (
        <>
          <div className="row g-3 mb-3">
            {cards.map((c) => (
              <div className="col-6 col-lg-3" key={c.label}>
                <div className="glass stat-card"><div className="icon-bubble"><c.icon /></div><div><div className="value">{c.value}</div><div className="label">{c.label}</div></div></div>
              </div>
            ))}
          </div>

          {students.length > 0 && (
            <div className="row g-3">
              <div className="col-lg-8">
                <div className="glass overflow-hidden">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-3 border-bottom">
                    <div>{existing && <span className="badge-soft badge-blue">Editing saved attendance</span>}</div>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-soft" onClick={() => markAll('Present')}><FiCheckCircle className="me-1" />All Present</button>
                      <button className="btn btn-sm btn-soft" onClick={() => markAll('Absent')}>All Absent</button>
                    </div>
                  </div>
                  <div className="table-responsive" style={{ maxHeight: 460 }}>
                    <table className="table table-glass align-middle">
                      <thead><tr><th>Roll No</th><th>Student</th><th className="text-end">Status</th></tr></thead>
                      <tbody>
                        {students.map((s) => (
                          <tr key={s._id}>
                            <td>{s.rollNumber}</td>
                            <td><div className="d-flex align-items-center gap-2"><img className="avatar" alt="" src={avatarFor(s)} />{s.fullName}</div></td>
                            <td className="text-end">
                              <div className="att-toggle">
                                <button className={status[s._id] === 'Present' ? 'on-present' : ''} onClick={() => setStatus((p) => ({ ...p, [s._id]: 'Present' }))}>Present</button>
                                <button className={status[s._id] === 'Absent' ? 'on-absent' : ''} onClick={() => setStatus((p) => ({ ...p, [s._id]: 'Absent' }))}>Absent</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-3 border-top text-end">
                    <button className="btn btn-gradient" onClick={save} disabled={saving}>{saving ? <Spinner /> : <><FiSave className="me-1" />Save Attendance</>}</button>
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="glass p-3 h-100">
                  <h6 className="text-center">Today's Split</h6>
                  <div className="chart-box">
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={[{ name: 'Present', value: stats.present }, { name: 'Absent', value: stats.absent }]} dataKey="value" innerRadius={55} outerRadius={90} paddingAngle={3}>
                          <Cell fill="#10b981" /><Cell fill="#ef4444" />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="d-flex justify-content-center gap-3 small">
                    <span><span className="badge-soft badge-green">●</span> Present {stats.present}</span>
                    <span><span className="badge-soft badge-red">●</span> Absent {stats.absent}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
