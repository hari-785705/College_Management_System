import React, { useEffect, useState } from 'react';
import { FiAward, FiBook } from 'react-icons/fi';
import api, { getAssetUrl } from '../../services/api';
import Loader from '../../components/Loader';
import PageTransition from '../../components/PageTransition';

export default function PublicFacultyPage() {
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [dept, setDept] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/faculty/public'), api.get('/departments')])
      .then(([fRes, dRes]) => {
        setFaculty(fRes.data.data || []);
        setDepartments(dRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = faculty.filter((f) => !dept || f.department?._id === dept);

  return (
    <PageTransition>
      <section className="bg-brand-gradient text-white py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">Academic Leadership</span>
          <h1 className="mt-2 text-4xl font-display font-extrabold">Our Distinguished Faculty</h1>
          <p className="mt-2 text-sky-100/85">Dedicated researchers, mentors, and educators guiding every department.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap gap-2 mb-8">
          <button onClick={() => setDept('')} className={`px-4 py-2 rounded-xl text-xs font-bold transition ${!dept ? 'btn-primary' : 'btn-secondary'}`}>All</button>
          {departments.map((d) => (
            <button key={d._id} onClick={() => setDept(d._id)} className={`px-4 py-2 rounded-xl text-xs font-bold transition ${dept === d._id ? 'btn-primary' : 'btn-secondary'}`}>
              {d.code}
            </button>
          ))}
        </div>

        {loading ? <Loader /> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((f) => {
              const initials = f.fullName.replace(/^(Dr\.|Prof\.)\s*/i, '').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
              return (
                <div key={f._id} className="glass-card p-6 hover:-translate-y-0.5 hover:shadow-glow transition">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-navy-900 to-brand-purple text-white flex items-center justify-center font-display font-bold text-lg shrink-0 overflow-hidden">
                      {f.photo ? <img src={getAssetUrl(f.photo)} alt={f.fullName} className="w-full h-full object-cover" /> : initials}
                    </div>
                    <div>
                      <h3 className="font-bold text-navy-900 dark:text-white">{f.fullName}</h3>
                      <p className="text-xs font-semibold text-brand-purple dark:text-sky-400">{f.designation}</p>
                      <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 mt-1">{f.department?.code}</span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/10 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <p className="flex items-center gap-1.5"><FiAward className="text-brand-purple" /> {f.qualification}</p>
                    <p className="flex items-center gap-1.5"><FiBook className="text-brand-blue" /> {f.specialization || f.department?.name} • {f.experienceYears} yrs exp.</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
