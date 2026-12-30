import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiUsers, FiBookOpen, FiAward, FiTrendingUp, FiArrowRight, FiCalendar,
  FiBell, FiCpu, FiShield, FiGlobe, FiLayers, FiStar, FiBriefcase,
} from 'react-icons/fi';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import PageTransition from '../../components/PageTransition';

const recruiters = ['Google', 'Microsoft', 'Amazon', 'TCS Digital', 'Infosys', 'Accenture', 'Deloitte', 'Qualcomm'];

const testimonials = [
  {
    name: 'Saanvi Reddy',
    dept: 'B.Tech CSE • Placed at Microsoft',
    quote: 'Nexora’s labs, faculty mentorship, and seamless digital ERP made managing projects, attendance, and placements effortless.',
  },
  {
    name: 'Rohan Verma',
    dept: 'B.Tech AI & ML • Placed at Google',
    quote: 'From real-world hackathons to semester GPA tracking and instant fee receipts, every campus experience feels truly modern.',
  },
  {
    name: 'Ishita Nair',
    dept: 'B.Tech ECE • Placed at Qualcomm',
    quote: 'The VLSI lab and research guidance from Dr. Meera Nair prepared me directly for core semiconductor interviews.',
  },
];

const features = [
  { icon: FiCpu, title: 'Next-Gen Research Labs', desc: 'AI supercomputing clusters, IoT sandboxes, robotics arenas, and modern cloud laboratories.' },
  { icon: FiBriefcase, title: 'Elite Placement Cell', desc: '140+ global recruiting partners, mock interview bootcamps, and dedicated career mentoring.' },
  { icon: FiShield, title: 'Unified Smart ERP', desc: 'QR-verified ID cards, live attendance alerts, online INR fee payments, and instant PDF grade cards.' },
  { icon: FiGlobe, title: 'Global Industry Exposure', desc: 'International exchange tracks, IEEE student chapters, and hands-on capstone partnerships.' },
];

export default function HomePage() {
  const [stats, setStats] = useState({
    totalStudents: 0, totalCourses: 0, totalFaculty: 0, totalDepartments: 0, placementPercentage: 94,
    collegeName: 'Nexora Institute of Technology & Management',
    tagline: 'Shaping Future Engineers, Innovators & Global Leaders',
  });
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get('/dashboard/public').then((res) => setStats((prev) => ({ ...prev, ...res.data.data }))).catch(() => {});
    api.get('/announcements/public?limit=12').then((res) => {
      const list = res.data.data || [];
      setEvents(list.filter((a) => a.category === 'Event').slice(0, 3));
      setAnnouncements(list.filter((a) => a.category !== 'Event').slice(0, 4));
    }).catch(() => {});
  }, []);

  const statItems = [
    { icon: FiUsers, label: 'Total Students', value: stats.totalStudents || 1840, suffix: '+' },
    { icon: FiBookOpen, label: 'Total Courses', value: stats.totalCourses || 8, suffix: '' },
    { icon: FiAward, label: 'Total Faculty', value: stats.totalFaculty || 120, suffix: '+' },
    { icon: FiTrendingUp, label: 'Placement Rate', value: stats.placementPercentage || 94, suffix: '%' },
  ];

  return (
    <PageTransition>
      {/* Hero Section */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-navy-950 text-white">
        <img
          src={`${import.meta.env.BASE_URL}images/campus-hero.jpg`}
          alt="Nexora Institute Campus"
          className="absolute inset-0 w-full h-full object-cover opacity-50 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-950/92 via-navy-900/78 to-brand-purple/55" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-brand-sky/20 blur-3xl" />
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-brand-purple/25 blur-3xl" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 text-sky-200 text-xs font-semibold uppercase tracking-widest mb-6">
              <FiLayers className="w-3.5 h-3.5" /> NAAC A+ Accredited • Smart ERP Campus
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold leading-[1.08] tracking-tight">
              {stats.collegeName}
            </h1>
            <p className="mt-5 text-lg sm:text-xl text-sky-100/90 leading-relaxed max-w-2xl">
              {stats.tagline}. Experience world-class engineering education backed by a connected platform for Admin, Faculty, and Students.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link to="/courses" className="btn-primary px-7 py-3.5 text-base shadow-glow">
                Explore Courses <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-base bg-white/10 hover:bg-white/20 backdrop-blur border border-white/25 transition"
              >
                Student Admission
              </Link>
              <Link
                to="/compiler"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-base bg-sky-500/20 hover:bg-sky-500/30 backdrop-blur border border-sky-300/35 text-sky-100 transition"
              >
                Free Coding Lab (C / Java / Py / SQL)
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-sky-200 hover:text-white transition"
              >
                Portal Login →
              </Link>
            </div>
          </motion.div>

          {/* Live Statistics Strip */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {statItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="glass-dark p-5 hover:border-sky-300/40 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-sky-200/80">{item.label}</span>
                    <Icon className="w-5 h-5 text-brand-sky" />
                  </div>
                  <p className="text-3xl sm:text-4xl font-display font-extrabold">
                    {item.value.toLocaleString('en-IN')}{item.suffix}
                  </p>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Why Choose Our College */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-purple dark:text-sky-400">Why Choose Us</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-navy-900 dark:text-white">
            Engineered for Academic & Career Excellence
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Combining modern pedagogy, industry-ready laboratories, and transparent digital governance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass-card p-6 hover:-translate-y-1 hover:shadow-glow transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple text-white flex items-center justify-center mb-4 shadow-md">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-navy-900 dark:text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Announcements & Upcoming Events */}
      <section className="bg-gradient-to-b from-slate-100 to-white dark:from-navy-900/60 dark:to-navy-950 py-20 border-y border-slate-200/70 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <span className="p-2.5 rounded-xl bg-brand-purple/10 text-brand-purple dark:text-sky-300"><FiBell className="w-5 h-5" /></span>
                <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Latest Announcements</h2>
              </div>
              <Link to="/login" className="text-xs font-semibold text-brand-purple dark:text-sky-400 hover:underline">View Portal →</Link>
            </div>
            <div className="space-y-4">
              {announcements.length === 0 ? (
                <div className="glass-card p-6 text-sm text-slate-500">Announcements will appear here once published by administration.</div>
              ) : (
                announcements.map((a) => (
                  <div key={a._id} className="glass-card p-5 border-l-4 border-l-brand-purple">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">{a.category}</span>
                      <span className="text-xs text-slate-500">{formatDate(a.createdAt)}</span>
                    </div>
                    <h3 className="font-bold text-navy-900 dark:text-white">{a.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{a.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <span className="p-2.5 rounded-xl bg-brand-blue/10 text-brand-blue dark:text-sky-300"><FiCalendar className="w-5 h-5" /></span>
                <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Upcoming College Events</h2>
              </div>
            </div>
            <div className="space-y-4">
              {events.length === 0 ? (
                <div className="glass-card p-6 text-sm text-slate-500">Upcoming campus events will be listed here soon.</div>
              ) : (
                events.map((ev) => (
                  <div key={ev._id} className="glass-card p-5 flex items-start gap-4 hover:shadow-glow transition">
                    <div className="shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-navy-900 to-brand-purple text-white flex flex-col items-center justify-center">
                      <span className="text-xs uppercase opacity-80">
                        {ev.eventDate ? new Date(ev.eventDate).toLocaleString('en-IN', { month: 'short' }) : 'TBD'}
                      </span>
                      <span className="text-xl font-display font-bold">
                        {ev.eventDate ? new Date(ev.eventDate).getDate() : '--'}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-navy-900 dark:text-white">{ev.title}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{ev.message}</p>
                      {ev.location && <p className="text-xs font-semibold text-brand-blue dark:text-sky-300 mt-2">📍 {ev.location}</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Placement Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="rounded-3xl bg-brand-gradient p-8 sm:p-12 text-white shadow-2xl overflow-hidden relative">
          <div className="absolute -right-12 -top-12 w-72 h-72 rounded-full bg-brand-sky/20 blur-3xl" />
          <div className="relative z-10 grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-sky-300">Placement Highlights 2026</span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold">
                {stats.placementPercentage || 94}% Placements Across Global Tech Leaders
              </h2>
              <p className="mt-4 text-sky-100/85">
                Highest Package: <strong className="text-white">₹42 LPA</strong> • Average Package: <strong className="text-white">₹9.8 LPA</strong> • Recruiting Partners: <strong className="text-white">140+</strong>
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {recruiters.map((r) => (
                <div key={r} className="px-3 py-4 rounded-2xl bg-white/10 backdrop-blur border border-white/15 text-center text-sm font-bold tracking-wide">
                  {r}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-purple dark:text-sky-400">Student Voices</span>
          <h2 className="mt-2 text-3xl font-display font-bold text-navy-900 dark:text-white">Hear From Our Alumni & Scholars</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="glass-card p-6">
              <div className="flex gap-1 text-amber-400 mb-4">
                {[...Array(5)].map((_, i) => <FiStar key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">“{t.quote}”</p>
              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10">
                <p className="font-bold text-navy-900 dark:text-white">{t.name}</p>
                <p className="text-xs text-brand-purple dark:text-sky-400">{t.dept}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PageTransition>
  );
}
