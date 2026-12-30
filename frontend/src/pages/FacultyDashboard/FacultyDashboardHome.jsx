import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiUsers, FiCheckSquare, FiCalendar, FiUpload, FiBell } from 'react-icons/fi';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

export default function FacultyDashboardHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/faculty').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading faculty workspace..." />;
  const s = data?.stats || {};

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-brand-gradient text-white p-7 shadow-lg">
        <span className="text-xs font-bold uppercase tracking-widest text-sky-300">Faculty Portal</span>
        <h2 className="text-2xl sm:text-3xl font-display font-bold mt-1">Welcome, {data?.faculty?.fullName}</h2>
        <p className="text-sm text-sky-100/85 mt-1">{data?.faculty?.designation} • {data?.faculty?.department?.name}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiBook} label="Assigned Subjects" value={s.assignedSubjectsCount || 0} color="from-brand-purple to-violet-600" />
        <StatCard icon={FiCalendar} label="Assigned Classes" value={s.assignedClassesCount || 0} color="from-brand-blue to-indigo-600" />
        <StatCard icon={FiUsers} label="Students Scoped" value={s.totalStudentsUnderGuidance || 0} color="from-sky-500 to-brand-blue" />
        <StatCard icon={FiCheckSquare} label="Sessions Marked" value={s.classesMarked || 0} color="from-emerald-500 to-teal-600" />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Link to="/faculty/attendance" className="glass-card p-5 flex items-center gap-3 font-semibold hover:shadow-glow transition"><FiCheckSquare className="text-emerald-500 w-5 h-5" /> Mark Class Attendance</Link>
        <Link to="/faculty/marks" className="glass-card p-5 flex items-center gap-3 font-semibold hover:shadow-glow transition"><FiUpload className="text-brand-purple w-5 h-5" /> Upload Internal Marks</Link>
        <Link to="/faculty/announcements" className="glass-card p-5 flex items-center gap-3 font-semibold hover:shadow-glow transition"><FiBell className="text-brand-blue w-5 h-5" /> Share Class Notice</Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="font-display font-bold mb-4">My Scheduled Classes</h3>
          <div className="space-y-2.5">
            {(data?.timetable || []).slice(0, 6).map((t) => (
              <div key={t._id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800/80 flex justify-between items-center text-sm">
                <div>
                  <p className="font-bold">{t.subjectCode} — {t.subjectName}</p>
                  <p className="text-xs text-slate-500">{t.dayOfWeek} • {t.startTime}–{t.endTime} • Room {t.classroom}</p>
                </div>
                <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{t.sessionType}</span>
              </div>
            ))}
            {(!data?.timetable || data.timetable.length === 0) && <p className="text-sm text-slate-500">No timetable slots assigned yet.</p>}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-display font-bold mb-4">Administrative Announcements</h3>
          <div className="space-y-2.5">
            {(data?.announcements || []).map((a) => (
              <div key={a._id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800/80">
                <p className="font-semibold text-sm">{a.title}</p>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{a.message}</p>
                <span className="text-[11px] text-slate-400">{formatDate(a.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
