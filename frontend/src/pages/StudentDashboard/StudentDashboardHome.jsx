import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiAward, FiCreditCard, FiAlertTriangle, FiFileText, FiBell } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatINR, formatDate } from '../../utils/formatters';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

export default function StudentDashboardHome() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/student').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading your student portal..." />;
  const s = data?.stats || {};
  const st = user?.profile || {};

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-brand-gradient text-white p-7 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">{st.rollNumber} • {st.department?.code}</span>
          <h2 className="text-2xl sm:text-3xl font-display font-bold mt-1">Welcome, {user?.fullName}</h2>
          <p className="text-sm text-sky-100/85 mt-1">Year {st.year} • Semester {st.semester} • Section {st.section} • {st.academicYear}</p>
        </div>
        <Link to="/student/id-card" className="btn-secondary bg-white/15 border-white/25 text-white hover:bg-white/25">
          <FiCreditCard /> View Digital ID Card
        </Link>
      </div>

      {s.shortage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex items-center gap-3 text-rose-700 dark:text-rose-300 text-sm">
          <FiAlertTriangle className="w-5 h-5 shrink-0" />
          <p><strong>Attendance Shortage Warning:</strong> Your overall attendance ({s.attendancePercentage}%) is below 75%. Please attend upcoming lectures to avoid exam eligibility issues.</p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiCalendar} label="Overall Attendance" value={`${s.attendancePercentage || 0}%`} subtitle={`${s.presentClasses || 0}/${s.totalClasses || 0} classes`} color={s.shortage ? 'from-rose-500 to-red-600' : 'from-emerald-500 to-teal-600'} />
        <StatCard icon={FiAward} label="Latest SGPA" value={s.latestSgpa || '—'} subtitle={`${s.publishedResultsCount || 0} result(s) live`} color="from-brand-purple to-violet-600" />
        <StatCard icon={FiCreditCard} label="Pending Fees" value={formatINR(s.pendingFee)} subtitle={`Paid: ${formatINR(s.paidFee)}`} color={s.pendingFee > 0 ? 'from-amber-500 to-orange-600' : 'from-emerald-500 to-teal-600'} />
        <StatCard icon={FiFileText} label="Weekly Classes" value={data?.timetable?.length || 0} subtitle="Mon – Sat slots" color="from-brand-blue to-sky-500" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-display font-bold">Subject-wise Attendance</h3>
            <Link to="/student/attendance" className="text-xs font-semibold text-brand-purple dark:text-sky-400">Details →</Link>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.subjectAttendance || []}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                <XAxis dataKey="subjectCode" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip formatter={(v) => [`${v}%`, 'Attendance']} />
                <Bar dataKey="percentage" fill="#6D28D9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-display font-bold flex items-center gap-2"><FiBell className="text-brand-purple" /> College Announcements</h3>
            <Link to="/student/announcements" className="text-xs font-semibold text-brand-purple dark:text-sky-400">All →</Link>
          </div>
          <div className="space-y-3">
            {(data?.announcements || []).map((a) => (
              <div key={a._id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800/80">
                <div className="flex justify-between text-xs mb-1">
                  <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{a.category}</span>
                  <span className="text-slate-400">{formatDate(a.createdAt)}</span>
                </div>
                <p className="font-semibold text-sm">{a.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
