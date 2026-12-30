import React, { useEffect, useState } from 'react';
import { FiBookOpen, FiClock } from 'react-icons/fi';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';
import Loader from '../../components/Loader';

export default function StudentCoursesPage() {
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cid = user?.profile?.course?._id || user?.profile?.course;
    if (cid) {
      api.get(`/courses/${cid}`).then((res) => setCourse(res.data.data)).finally(() => setLoading(false));
    } else {
      api.get('/courses', { params: { department: user?.profile?.department?._id } })
        .then((res) => setCourse(res.data.data?.[0] || null))
        .finally(() => setLoading(false));
    }
  }, [user]);

  if (loading) return <Loader />;
  if (!course) return <div className="glass-card p-10 text-center text-slate-500">No enrolled course found.</div>;

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 border-l-4 border-l-brand-purple">
        <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{course.code} • {course.degree}</span>
        <h2 className="text-2xl font-display font-bold mt-2 text-navy-900 dark:text-white">{course.name}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{course.description}</p>
        <div className="flex flex-wrap gap-5 mt-4 text-xs font-semibold text-slate-500">
          <span className="flex items-center gap-1.5"><FiClock /> {course.duration}</span>
          <span>Department: {course.department?.name}</span>
          <span>Semester Fee: {formatINR(course.semesterFee)}</span>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2"><FiBookOpen className="text-brand-purple" /> Curriculum Subjects</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(course.subjects || []).map((sub, i) => (
            <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-navy-800/80 border border-slate-200 dark:border-white/10">
              <div className="flex justify-between mb-1">
                <span className="font-mono text-xs font-bold text-brand-purple dark:text-sky-300">{sub.code}</span>
                <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">{sub.credits} Credits</span>
              </div>
              <p className="font-semibold text-sm text-navy-900 dark:text-white">{sub.name}</p>
              <p className="text-xs text-slate-500 mt-1">Semester {sub.semester} • {sub.type}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
