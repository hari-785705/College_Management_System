import React, { useEffect, useState } from 'react';
import { FiSearch, FiUser } from 'react-icons/fi';
import api, { getAssetUrl } from '../../services/api';
import Loader from '../../components/Loader';
import PageTransition from '../../components/PageTransition';

export default function PublicStudentsPage() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('');

  useEffect(() => {
    Promise.all([api.get('/students/public'), api.get('/departments')])
      .then(([sRes, dRes]) => {
        setStudents(sRes.data.data || []);
        setDepartments(dRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    return (!dept || s.department?._id === dept) && (!q || s.fullName.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q));
  });

  return (
    <PageTransition>
      <section className="bg-brand-gradient text-white py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">Campus Community</span>
          <h1 className="mt-2 text-4xl font-display font-extrabold">Student Directory</h1>
          <p className="mt-2 text-sky-100/85">Showing public student roster details only. Sign in to the Admin or Faculty portal for full records.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="glass-card p-4 mb-8 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-3 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or roll number..." className="input-field pl-10" />
          </div>
          <select value={dept} onChange={(e) => setDept(e.target.value)} className="input-field sm:w-64">
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </div>

        {loading ? <Loader /> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((s) => (
              <div key={s._id} className="glass-card p-5 text-center hover:-translate-y-0.5 transition">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple text-white flex items-center justify-center font-display font-bold text-xl shadow-md overflow-hidden">
                  {s.photo ? <img src={getAssetUrl(s.photo)} alt={s.fullName} className="w-full h-full object-cover" /> : <FiUser className="w-7 h-7" />}
                </div>
                <h3 className="mt-3 font-bold text-navy-900 dark:text-white">{s.fullName}</h3>
                <p className="text-xs font-mono text-brand-purple dark:text-sky-400 mt-0.5">{s.rollNumber}</p>
                <p className="text-xs text-slate-500 mt-2">{s.department?.code} • Year {s.year} / Sem {s.semester} ({s.section})</p>
              </div>
            ))}
            {filtered.length === 0 && <div className="col-span-full glass-card p-10 text-center text-slate-500">No students found.</div>}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
