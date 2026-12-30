import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import {
  FiUsers, FiBookOpen, FiLayers, FiUserCheck, FiDollarSign,
  FiAlertCircle, FiCalendar, FiCreditCard, FiBell, FiPlus,
} from 'react-icons/fi';
import api from '../../services/api';
import { formatINR, formatDateTime } from '../../utils/formatters';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

const PIE_COLORS = ['#10B981', '#F59E0B'];

export default function AdminDashboardHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading dashboard analytics..." />;
  const s = data?.stats || {};

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard icon={FiUsers} label="Total Students" value={s.totalStudents || 0} subtitle="Active enrollments" color="from-brand-blue to-indigo-600" />
        <StatCard icon={FiUserCheck} label="Total Faculty" value={s.totalFaculty || 0} subtitle={`${s.totalDepartments || 0} departments`} color="from-brand-purple to-violet-600" delay={0.05} />
        <StatCard icon={FiCalendar} label="Attendance Rate" value={`${s.todayAttendancePercent || 0}%`} subtitle={s.todayMarkedCount ? `${s.todayMarkedCount} marked today` : 'Latest recorded session'} color="from-emerald-500 to-teal-600" delay={0.1} />
        <StatCard icon={FiDollarSign} label="Fees Collected" value={formatINR(s.totalFeeCollection)} subtitle={`Pending: ${formatINR(s.pendingFees)}`} color="from-sky-500 to-brand-blue" delay={0.15} />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/admin/students', icon: FiPlus, label: 'Add Student' },
          { to: '/admin/attendance', icon: FiCalendar, label: 'Mark Attendance' },
          { to: '/admin/fees', icon: FiCreditCard, label: 'Manage Fees' },
          { to: '/admin/announcements', icon: FiBell, label: 'Post Notice' },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <Link key={q.to} to={q.to} className="glass-card px-4 py-3.5 flex items-center gap-2.5 text-sm font-semibold text-navy-900 dark:text-white hover:border-brand-purple hover:shadow-glow transition">
              <span className="p-2 rounded-lg bg-brand-purple/10 text-brand-purple dark:text-sky-300"><Icon className="w-4 h-4" /></span>
              {q.label}
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-navy-900 dark:text-white">Students by Department</h2>
            <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">{s.totalCourses || 0} Courses</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.charts?.studentsByDepartment || []}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="students" fill="#6D28D9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="font-display font-bold text-navy-900 dark:text-white mb-4">Fee Collection Split (₹)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data?.charts?.feeBreakdown || []} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={4}>
                  {(data?.charts?.feeBreakdown || []).map((_, idx) => <Cell key={idx} fill={PIE_COLORS[idx % 2]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatINR(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Attendance Trend & Recent Logs */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="font-display font-bold text-navy-900 dark:text-white mb-4">Attendance Trend (Last 7 Days)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.charts?.attendanceTrend || []}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip formatter={(v) => [`${v}%`, 'Attendance']} />
                <Line type="monotone" dataKey="percentage" stroke="#2563EB" strokeWidth={3} dot={{ r: 5, fill: '#6D28D9' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-navy-900 dark:text-white">Recent System Activities</h2>
            {s.openEnquiries > 0 && (
              <Link to="/admin/enquiries" className="badge bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                <FiAlertCircle /> {s.openEnquiries} new enquiries
              </Link>
            )}
          </div>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {(data?.recentActivities || []).map((log) => (
              <div key={log._id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800/70 flex items-start justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-navy-900 dark:text-white">{log.action}</span>{' '}
                  <span className="text-slate-500">on {log.resource}</span>
                  {log.details && <p className="text-slate-500 mt-0.5">{log.details}</p>}
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">{formatDateTime(log.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Payments & Announcements */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="font-display font-bold text-navy-900 dark:text-white mb-4">Latest Verified Payments</h2>
          <div className="space-y-2.5">
            {(data?.recentPayments || []).map((p) => (
              <div key={p._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-navy-800/70 text-sm">
                <div>
                  <p className="font-semibold text-navy-900 dark:text-white">{p.student?.fullName}</p>
                  <p className="text-xs text-slate-500 font-mono">{p.receiptNumber} • {p.paymentMethod}</p>
                </div>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatINR(p.amount)}</span>
              </div>
            ))}
            {(!data?.recentPayments || data.recentPayments.length === 0) && <p className="text-sm text-slate-500">No payments yet.</p>}
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-navy-900 dark:text-white">Latest Announcements</h2>
            <Link to="/admin/announcements" className="text-xs font-semibold text-brand-purple dark:text-sky-400">Manage →</Link>
          </div>
          <div className="space-y-2.5">
            {(data?.announcements || []).map((a) => (
              <div key={a._id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800/70">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{a.category}</span>
                  <span className="text-slate-400">{formatDateTime(a.createdAt)}</span>
                </div>
                <p className="font-semibold text-sm text-navy-900 dark:text-white">{a.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Extra quick stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div className="glass-card p-4 flex items-center gap-3"><FiLayers className="text-brand-purple w-5 h-5" /><div><span className="text-slate-500 block">Departments</span><strong className="text-base">{s.totalDepartments || 0}</strong></div></div>
        <div className="glass-card p-4 flex items-center gap-3"><FiBookOpen className="text-brand-blue w-5 h-5" /><div><span className="text-slate-500 block">Courses</span><strong className="text-base">{s.totalCourses || 0}</strong></div></div>
        <div className="glass-card p-4 flex items-center gap-3"><FiDollarSign className="text-emerald-500 w-5 h-5" /><div><span className="text-slate-500 block">Total Assigned</span><strong className="text-base">{formatINR(s.totalFeeAssigned)}</strong></div></div>
        <div className="glass-card p-4 flex items-center gap-3"><FiAlertCircle className="text-amber-500 w-5 h-5" /><div><span className="text-slate-500 block">Pending Fees</span><strong className="text-base">{formatINR(s.pendingFees)}</strong></div></div>
      </div>
    </div>
  );
}
