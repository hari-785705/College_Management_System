import React, { useEffect, useState } from 'react';
import { FiSearch, FiClock, FiUsers, FiBookOpen, FiCheckCircle } from 'react-icons/fi';
import api from '../../services/api';
import { formatINR } from '../../utils/formatters';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import PageTransition from '../../components/PageTransition';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/courses'), api.get('/departments')])
      .then(([cRes, dRes]) => {
        setCourses(cRes.data.data || []);
        setDepartments(dRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = courses.filter((c) => {
    const matchDept = !deptFilter || c.department?._id === deptFilter;
    const q = search.toLowerCase();
    const matchSearch = !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
    return matchDept && matchSearch;
  });

  return (
    <PageTransition>
      <section className="bg-brand-gradient text-white py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">Academic Programs</span>
          <h1 className="mt-2 text-4xl font-display font-extrabold">Courses & Engineering Degrees</h1>
          <p className="mt-2 text-sky-100/85 max-w-2xl">Explore accredited undergraduate programmes crafted for modern industry roles.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="glass-card p-4 mb-8 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search course name, code, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="input-field sm:w-64">
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </div>

        {loading ? (
          <Loader label="Loading courses..." />
        ) : filtered.length === 0 ? (
          <div className="glass-card p-12 text-center text-slate-500">No courses match your filter.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course) => (
              <div key={course._id} className="glass-card p-6 flex flex-col hover:-translate-y-1 hover:shadow-glow transition-all duration-300">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{course.code}</span>
                  <span className="badge bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">{course.department?.code || 'ENG'}</span>
                </div>
                <h3 className="text-lg font-display font-bold text-navy-900 dark:text-white">{course.name}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3 flex-1">{course.description}</p>

                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10 grid grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5"><FiClock className="text-brand-purple" /> {course.duration}</div>
                  <div className="flex items-center gap-1.5"><FiUsers className="text-brand-blue" /> {course.availableSeats} seats left</div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-navy-900 dark:text-white">{formatINR(course.semesterFee)} <span className="text-xs font-normal text-slate-500">/sem</span></span>
                  <button onClick={() => setSelected(course)} className="text-sm font-semibold text-brand-purple dark:text-sky-400 hover:underline">
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.name} subtitle={`${selected?.code} • ${selected?.department?.name || ''}`}>
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selected.description}</p>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800"><span className="text-xs text-slate-500 block">Duration</span><strong>{selected.duration}</strong></div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800"><span className="text-xs text-slate-500 block">Available Seats</span><strong>{selected.availableSeats} / {selected.totalSeats}</strong></div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800"><span className="text-xs text-slate-500 block">Semester Fee</span><strong>{formatINR(selected.semesterFee)}</strong></div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800"><span className="text-xs text-slate-500 block">Degree</span><strong>{selected.degree}</strong></div>
            </div>
            <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-navy-800/70 text-sm">
              <strong className="flex items-center gap-1.5 text-navy-900 dark:text-white"><FiCheckCircle className="text-emerald-500" /> Eligibility</strong>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{selected.eligibility}</p>
            </div>
            {selected.subjects?.length > 0 && (
              <div>
                <h4 className="font-bold text-sm mb-2 flex items-center gap-1.5"><FiBookOpen className="text-brand-purple" /> Core Curriculum Subjects</h4>
                <div className="grid sm:grid-cols-2 gap-2">
                  {selected.subjects.map((sub, i) => (
                    <div key={i} className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs flex items-center justify-between">
                      <span><strong>{sub.code}</strong> — {sub.name}</span>
                      <span className="badge bg-slate-100 dark:bg-white/10">{sub.credits} Cr</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
