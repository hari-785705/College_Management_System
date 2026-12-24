import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FiBell, FiBookOpen, FiCheckSquare, FiPlus, FiUserCheck, FiUsers } from 'react-icons/fi';
import { avatarFor, formatDate } from '../../constants';
import { dashboardApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext.jsx';
import AnimatedCounter from '../../components/AnimatedCounter.jsx';
import Loader from '../../components/Loader.jsx';

const COLORS = ['#2563eb', '#7c3aed', '#06b6d4', '#f59e0b', '#10b981', '#ec4899', '#6366f1', '#f97316'];

export default function Dashboard() {
  const { admin } = useAuth();
  const { data, loading, error, reload } = useFetch(() => dashboardApi.stats(), []);

  if (loading) return <Loader text="Loading dashboard..." />;
  if (error) return <div className="empty-state glass text-danger">{error}<div><button className="btn btn-soft mt-3" onClick={reload}>Retry</button></div></div>;

  const { totals, today, recentStudents, announcements, byDepartment, trend } = data;
  const cards = [
    { label: 'Total Students', value: totals.students, icon: FiUsers },
    { label: 'Total Courses', value: totals.courses, icon: FiBookOpen },
    { label: 'Total Faculty', value: totals.faculty, icon: FiUserCheck },
    { label: "Today's Attendance", value: today.percentage, suffix: '%', icon: FiCheckSquare },
  ];
  const quick = [
    { to: '/admin/students?add=1', label: 'Add Student', icon: FiUsers },
    { to: '/admin/courses?add=1', label: 'Add Course', icon: FiBookOpen },
    { to: '/admin/attendance', label: 'Mark Attendance', icon: FiCheckSquare },
    { to: '/admin/announcements?add=1', label: 'New Announcement', icon: FiBell },
  ];

  return (
    <>
      <div className="page-head">
        <div><h2>Welcome back, {admin.name.split(' ')[0]} 👋</h2><p className="text-muted mb-0">Here's what's happening on campus today.</p></div>
      </div>

      <div className="row g-3 mb-3">
        {cards.map((c, i) => (
          <div className="col-6 col-xl-3" key={c.label}>
            <motion.div className="glass stat-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <div className="icon-bubble"><c.icon /></div>
              <div><div className="value"><AnimatedCounter value={c.value} suffix={c.suffix} /></div><div className="label">{c.label}</div></div>
            </motion.div>
          </div>
        ))}
      </div>

      <div className="glass p-3 mb-3 d-flex flex-wrap gap-2 align-items-center">
        <b className="me-2">Quick actions</b>
        {quick.map((q) => <Link key={q.to} to={q.to} className="btn btn-soft btn-sm"><FiPlus className="me-1" /><q.icon className="me-1" />{q.label}</Link>)}
      </div>

      <div className="row g-3 mb-3">
        <div className="col-lg-8">
          <div className="glass p-3 h-100"><h6>Attendance — last 7 days</h6>
            <div className="chart-box">
              <ResponsiveContainer>
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip formatter={(v) => `${v}%`} />
                  <Line type="monotone" dataKey="percentage" name="Attendance" stroke="#7c3aed" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="glass p-3 h-100"><h6>Today's Attendance Overview</h6>
            {today.total === 0 ? <div className="empty-state">No attendance marked today</div> : (
              <>
                <div className="chart-box" style={{ height: 210 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={[{ name: 'Present', value: today.present }, { name: 'Absent', value: today.absent }]} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3}>
                        <Cell fill="#10b981" /><Cell fill="#ef4444" />
                      </Pie>
                      <Tooltip /><Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-center mb-0"><b>{today.present}</b> present · <b>{today.absent}</b> absent</p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="glass p-3 h-100"><h6>Students by Department</h6>
            <div className="chart-box">
              <ResponsiveContainer>
                <BarChart data={byDepartment}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
                  <Bar dataKey="count" name="Students" radius={[6, 6, 0, 0]}>{byDepartment.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="glass p-3 h-100"><div className="d-flex justify-content-between"><h6>Recent Student Registrations</h6><Link to="/admin/students" className="small">View all</Link></div>
            {!recentStudents.length ? <div className="empty-state">No students yet</div> : recentStudents.map((s) => (
              <div className="timeline-item d-flex align-items-center gap-3" key={s._id}>
                <img className="avatar" alt="" src={avatarFor(s)} />
                <div className="flex-grow-1"><div className="fw-semibold">{s.fullName}</div><small className="text-muted">{s.department?.name} · Year {s.year}</small></div>
                <small className="text-muted">{formatDate(s.createdAt)}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="col-12">
          <div className="glass p-3"><div className="d-flex justify-content-between"><h6>Latest Announcements</h6><Link to="/admin/announcements" className="small">Manage</Link></div>
            {!announcements.length ? <div className="empty-state">No announcements yet</div> : announcements.map((a) => (
              <div className="timeline-item d-flex justify-content-between gap-3" key={a._id}>
                <div><div className="fw-semibold">{a.title}</div><small className="text-muted">{a.message}</small></div>
                <span className={`badge-soft align-self-start ${a.type === 'event' ? 'badge-blue' : 'badge-purple'}`}>{a.type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
