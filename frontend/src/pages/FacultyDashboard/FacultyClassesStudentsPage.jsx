import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Loader from '../../components/Loader';

export default function FacultyClassesStudentsPage({ mode = 'classes' }) {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students').then((res) => setStudents(res.data.data || [])).finally(() => setLoading(false));
  }, []);

  const classes = user?.profile?.assignedClasses || [];
  const subjects = user?.profile?.assignedSubjects || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">
          {mode === 'subjects' ? 'My Assigned Subjects' : mode === 'students' ? 'My Class Students' : 'Assigned Classes'}
        </h2>
        <p className="text-sm text-slate-500">Access is strictly scoped to classes and subjects assigned to your faculty profile.</p>
      </div>

      {mode === 'subjects' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((c, i) => (
            <div key={i} className="glass-card p-5">
              <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{c.subjectCode}</span>
              <h3 className="font-bold text-lg mt-2 text-navy-900 dark:text-white">{c.subjectName}</h3>
              <p className="text-xs text-slate-500 mt-1">Year {c.year} • Semester {c.semester} • Section {c.section}</p>
            </div>
          ))}
          {classes.length === 0 && subjects.map((sub) => (
            <div key={sub} className="glass-card p-5"><span className="font-bold">{sub}</span></div>
          ))}
        </div>
      )}

      {mode === 'classes' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((c, i) => (
            <div key={i} className="glass-card p-5 border-l-4 border-l-brand-blue">
              <p className="text-xs font-bold uppercase text-brand-blue">{c.subjectCode}</p>
              <h3 className="font-bold text-navy-900 dark:text-white mt-1">{c.subjectName}</h3>
              <p className="text-xs text-slate-500 mt-2">Year {c.year} • Sem {c.semester} • Sec {c.section}</p>
            </div>
          ))}
        </div>
      )}

      {mode === 'students' && (loading ? <Loader /> : (
        <div className="table-shell">
          <table className="erp-table">
            <thead><tr><th>Roll No</th><th>Name</th><th>Dept</th><th>Year / Sem</th><th>Email</th><th>Mobile</th></tr></thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td className="font-mono text-xs font-bold text-brand-purple dark:text-sky-300">{s.rollNumber}</td>
                  <td className="font-semibold">{s.fullName}</td>
                  <td>{s.department?.code}</td>
                  <td>Yr {s.year} / S{s.semester} ({s.section})</td>
                  <td className="text-xs">{s.email}</td>
                  <td className="text-xs">{s.mobile}</td>
                </tr>
              ))}
              {students.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-slate-500">No students found in your assigned classes.</td></tr>}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
