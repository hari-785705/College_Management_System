import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiAward, FiBookOpen, FiBriefcase, FiCalendar, FiCpu, FiGlobe, FiUsers, FiTrendingUp, FiBell } from 'react-icons/fi';
import { FaGraduationCap } from 'react-icons/fa';
import { COLLEGE, HERO_IMG, formatDate } from '../constants';
import { announcementsApi, dashboardApi } from '../services/api';
import useFetch from '../hooks/useFetch';
import AnimatedCounter from '../components/AnimatedCounter.jsx';
import SectionTitle from '../components/SectionTitle.jsx';

const why = [
  { icon: FiAward, title: 'Academic Excellence', text: 'Industry-aligned curriculum taught by experienced, highly qualified faculty.' },
  { icon: FiBriefcase, title: 'Top Placements', text: 'Dedicated training and placement cell with leading recruiters every year.' },
  { icon: FiCpu, title: 'Modern Laboratories', text: 'Well-equipped labs, innovation centre and high-speed campus network.' },
  { icon: FiGlobe, title: 'Global Exposure', text: 'International collaborations, exchange programmes and guest lectures.' },
  { icon: FiUsers, title: 'Vibrant Campus Life', text: 'Clubs, sports, cultural fests and hackathons throughout the year.' },
  { icon: FiTrendingUp, title: 'Research & Innovation', text: 'Funded projects, incubation support and publication guidance.' },
];

const testimonials = [
  { name: 'Aarav Sharma', role: 'CSE, Placed at a leading product company', text: 'The faculty mentoring and the coding clubs completely changed how I learn. The placement training was outstanding.' },
  { name: 'Diya Reddy', role: 'AIML, Final Year', text: 'Labs are modern and the projects are real. I published my first research paper in my third year.' },
  { name: 'Rohan Patel', role: 'ECE Alumnus, now Design Engineer', text: 'Great campus, supportive teachers and amazing friends. SCE prepared me for industry from day one.' },
];

export default function Home() {
  const { data: stats } = useFetch(() => dashboardApi.publicStats(), []);
  const { data: notices } = useFetch(() => announcementsApi.list({ type: 'announcement', limit: 4 }), []);
  const { data: events } = useFetch(() => announcementsApi.list({ type: 'event', limit: 4 }), []);

  const s = stats || { students: 0, courses: 0, faculty: 0, placement: 0 };
  const upcoming = (events || []).filter((e) => !e.eventDate || new Date(e.eventDate) >= new Date(Date.now() - 86400000));

  return (
    <>
      {/* HERO */}
      <section className="hero" style={{ backgroundImage: `linear-gradient(120deg, rgba(30,64,175,.92), rgba(109,40,217,.86)), url(${HERO_IMG})` }}>
        <motion.div className="blob" style={{ width: 320, height: 320, background: '#60a5fa', top: -80, left: -80 }} animate={{ y: [0, 30, 0] }} transition={{ repeat: Infinity, duration: 7 }} />
        <motion.div className="blob" style={{ width: 380, height: 380, background: '#a78bfa', bottom: -140, right: -90 }} animate={{ y: [0, -30, 0] }} transition={{ repeat: Infinity, duration: 8 }} />
        <div className="container position-relative">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="glass-dark d-inline-flex align-items-center gap-2 px-3 py-2 mb-3 small"><FaGraduationCap /> Admissions Open 2026-27</span>
            <h1>{COLLEGE.name}</h1>
            <h4 className="fw-light mb-3">{COLLEGE.tagline}</h4>
            <p className="lead">Welcome to a campus where curiosity meets opportunity. Explore our programmes, join a thriving community and shape a career that matters.</p>
            <div className="d-flex flex-wrap gap-3 mt-4">
              <Link to="/courses" className="btn btn-light btn-lg fw-semibold px-4" style={{ borderRadius: 14, color: '#5b21b6' }}><FiBookOpen className="me-2" />Explore Courses</Link>
              <Link to="/contact?type=admission" className="btn btn-outline-glass btn-lg px-4"><FaGraduationCap className="me-2" />Student Admission</Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <div className="container stat-band">
        <div className="row g-3">
          {[
            { label: 'Total Students', value: s.students, suffix: '+', icon: FiUsers },
            { label: 'Total Courses', value: s.courses, suffix: '', icon: FiBookOpen },
            { label: 'Total Faculty', value: s.faculty, suffix: '+', icon: FiAward },
            { label: 'Placement Percentage', value: s.placement, suffix: '%', icon: FiTrendingUp },
          ].map((x, i) => (
            <div className="col-6 col-lg-3" key={x.label}>
              <motion.div className="glass stat-box" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <x.icon className="mb-2 text-primary" size={26} />
                <div className="num gradient-text"><AnimatedCounter value={x.value} suffix={x.suffix} /></div>
                <div className="lbl">{x.label}</div>
              </motion.div>
            </div>
          ))}
        </div>
      </div>

      {/* ANNOUNCEMENTS + EVENTS */}
      <section className="section">
        <div className="container">
          <SectionTitle tag="NEWS & EVENTS" title="What's Happening on Campus" />
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="glass p-4 h-100">
                <h5 className="mb-3 d-flex align-items-center gap-2"><FiBell className="text-primary" /> Latest Announcements</h5>
                {!notices?.length && <p className="text-muted">No announcements yet.</p>}
                {(notices || []).map((n) => (
                  <div className="timeline-item" key={n._id}>
                    <div className="fw-semibold">{n.title}</div>
                    <div className="small text-muted">{n.message}</div>
                    <small className="text-primary">{formatDate(n.createdAt)}</small>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-lg-6">
              <div className="glass p-4 h-100">
                <h5 className="mb-3 d-flex align-items-center gap-2"><FiCalendar className="text-primary" /> Upcoming Events</h5>
                {!upcoming.length && <p className="text-muted">No upcoming events.</p>}
                {upcoming.map((ev) => (
                  <div className="timeline-item d-flex gap-3" key={ev._id}>
                    <div className="date-chip">
                      <b>{ev.eventDate ? new Date(ev.eventDate).getUTCDate() : '—'}</b>
                      <small>{ev.eventDate ? new Date(ev.eventDate).toLocaleString('en', { month: 'short', timeZone: 'UTC' }).toUpperCase() : ''}</small>
                    </div>
                    <div>
                      <div className="fw-semibold">{ev.title}</div>
                      <div className="small text-muted">{ev.message}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section pt-0">
        <div className="container">
          <SectionTitle tag="WHY US" title="Why Choose Our College" subtitle="Everything you need to learn, grow and launch a successful career." />
          <div className="row g-4">
            {why.map((w, i) => (
              <div className="col-md-6 col-lg-4" key={w.title}>
                <motion.div className="glass card-glass" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                  <div className="icon-bubble"><w.icon /></div>
                  <h5>{w.title}</h5>
                  <p className="text-muted mb-0 small">{w.text}</p>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section pt-0">
        <div className="container">
          <SectionTitle tag="TESTIMONIALS" title="Hear From Our Students" />
          <div className="row g-4">
            {testimonials.map((t, i) => (
              <div className="col-md-4" key={t.name}>
                <motion.div className="glass card-glass testimonial" initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                  <div className="quote">“</div>
                  <p className="text-muted">{t.text}</p>
                  <div className="d-flex align-items-center gap-3 mt-3">
                    <img className="avatar" alt="" src={`https://ui-avatars.com/api/?background=2563eb&color=fff&bold=true&name=${encodeURIComponent(t.name)}`} />
                    <div><div className="fw-semibold">{t.name}</div><small className="text-muted">{t.role}</small></div>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container pb-4">
        <div className="glass p-5 text-center" style={{ background: 'var(--grad)', color: '#fff' }}>
          <h3>Ready to begin your journey?</h3>
          <p className="opacity-75">Talk to our admissions team and take the first step towards a brilliant career.</p>
          <Link to="/contact?type=admission" className="btn btn-light fw-semibold px-4" style={{ borderRadius: 12, color: '#5b21b6' }}>Apply for Admission</Link>
        </div>
      </section>
    </>
  );
}
