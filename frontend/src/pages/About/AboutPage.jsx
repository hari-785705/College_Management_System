import React, { useEffect, useState } from 'react';
import { FiTarget, FiEye, FiMonitor, FiBook, FiActivity, FiHome, FiTruck, FiAward } from 'react-icons/fi';
import api from '../../services/api';
import PageTransition from '../../components/PageTransition';

const facilities = [
  { icon: FiMonitor, title: 'Computer & AI Laboratories', desc: '14 high-speed computing labs equipped with RTX workstations, cloud sandboxes, and 10 Gbps campus fiber.' },
  { icon: FiBook, title: 'Digital Central Library', desc: 'Over 85,000 volumes, IEEE/ACM digital subscriptions, quiet study pods, and 24x7 e-journal access.' },
  { icon: FiActivity, title: 'Sports & Wellness Arena', desc: 'Indoor badminton, gym, football turf, cricket ground, athletics track, and basketball courts.' },
  { icon: FiHome, title: 'Residential Hostels', desc: 'Secure, Wi-Fi-enabled separate hostels with hygienic dining halls, study lounges, and medical care.' },
  { icon: FiTruck, title: 'Campus Transportation', desc: 'GPS-tracked fleet of 38 AC/non-AC buses covering all major city routes with live schedule notifications.' },
  { icon: FiAward, title: 'Innovation & Incubation Hub', desc: 'Dedicated startup cell, 3D printing lab, patent clinic, and seed mentorship for student ventures.' },
];

export default function AboutPage() {
  const [info, setInfo] = useState({
    collegeName: 'Nexora Institute of Technology & Management',
    establishedYear: 2008,
    principalName: 'Dr. Rameshwar Prasad',
    principalMessage:
      'At Nexora Institute of Technology & Management, we cultivate analytical rigor, ethical leadership, and real-world engineering craftsmanship. Our digital-first campus empowers students, faculty, and administrators to thrive in an interconnected world.',
  });
  const [facultyCount, setFacultyCount] = useState(0);

  useEffect(() => {
    api.get('/dashboard/public').then((res) => {
      if (res.data.data) setInfo((p) => ({ ...p, ...res.data.data }));
      setFacultyCount(res.data.data?.totalFaculty || 0);
    }).catch(() => {});
  }, []);

  return (
    <PageTransition>
      <section className="bg-brand-gradient text-white py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">About Our Institution</span>
          <h1 className="mt-3 text-4xl sm:text-5xl font-display font-extrabold">{info.collegeName}</h1>
          <p className="mt-4 text-sky-100/90 max-w-2xl mx-auto">
            Established in {info.establishedYear}, delivering autonomous engineering and technology education with NAAC A+ distinction.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Vision & Mission */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card p-8 border-t-4 border-t-brand-blue">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-500/20 text-brand-blue flex items-center justify-center mb-4">
              <FiEye className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Our Vision</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">
              To emerge as a globally recognized center of excellence in engineering education, interdisciplinary research, and ethical innovation that shapes sustainable societies.
            </p>
          </div>
          <div className="glass-card p-8 border-t-4 border-t-brand-purple">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-500/20 text-brand-purple flex items-center justify-center mb-4">
              <FiTarget className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Our Mission</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">
              Empower diverse learners through hands-on curricula, accomplished faculty mentorship ({facultyCount || '120+'} active faculty), cutting-edge laboratories, and industry partnerships backed by transparent digital ERP governance.
            </p>
          </div>
        </div>

        {/* History & Principal's Message */}
        <div className="grid lg:grid-cols-5 gap-8 items-stretch">
          <div className="lg:col-span-2 glass-card p-8">
            <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Our Legacy & History</h2>
            <div className="mt-6 space-y-5 border-l-2 border-brand-purple/40 pl-5">
              {[
                ['2008', 'Founded with 3 core engineering departments and 240 pioneering students.'],
                ['2014', 'Awarded Autonomous Status & NBA accreditation for core B.Tech tracks.'],
                ['2020', 'Launched AI & Machine Learning, Data Science, and Innovation Incubation Hub.'],
                ['2026', 'Rolled out Smart College ERP v2.0 uniting Admin, Faculty & Student workflows.'],
              ].map(([yr, text]) => (
                <div key={yr}>
                  <span className="text-sm font-extrabold text-brand-purple dark:text-sky-400">{yr}</span>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3 glass-card p-8 bg-gradient-to-br from-white to-blue-50/60 dark:from-navy-900 dark:to-navy-800/80 flex flex-col justify-center">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-purple dark:text-sky-400">Principal’s Message</span>
            <h2 className="mt-2 text-2xl font-display font-bold text-navy-900 dark:text-white">{info.principalName}</h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Principal & Director, {info.collegeName}</p>
            <blockquote className="mt-5 text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed italic border-l-4 border-brand-blue pl-5">
              “{info.principalMessage}”
            </blockquote>
          </div>
        </div>

        {/* Infrastructure & Facilities */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-purple dark:text-sky-400">Campus Infrastructure</span>
            <h2 className="mt-2 text-3xl font-display font-bold text-navy-900 dark:text-white">World-Class Facilities</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.map((fac) => {
              const Icon = fac.icon;
              return (
                <div key={fac.title} className="glass-card p-6 hover:-translate-y-0.5 transition">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple text-white flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-navy-900 dark:text-white">{fac.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{fac.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
