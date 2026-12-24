import { motion } from 'framer-motion';
import { FiActivity, FiBookOpen, FiCpu, FiEye, FiHome, FiTarget, FiUsers } from 'react-icons/fi';
import { COLLEGE } from '../constants';
import { facultyApi } from '../services/api';
import useFetch from '../hooks/useFetch';
import SectionTitle from '../components/SectionTitle.jsx';
import Loader from '../components/Loader.jsx';

const facilities = [
  { icon: FiHome, title: 'Infrastructure', text: 'A green 40-acre Wi-Fi enabled campus with smart classrooms, seminar halls, auditorium, cafeteria, hostels and transport.' },
  { icon: FiCpu, title: 'Laboratories', text: 'Advanced labs for computing, AI & ML, electronics, VLSI, power systems, thermal, CAD/CAM, structures and materials testing.' },
  { icon: FiBookOpen, title: 'Library', text: 'Over 60,000 books, 200+ journals, e-library access to IEEE, Springer and NPTEL, and quiet digital reading rooms open until 9 PM.' },
  { icon: FiActivity, title: 'Sports', text: 'Cricket ground, football field, basketball and volleyball courts, indoor games hall, gym and a 400 m athletics track.' },
];

const history = [
  ['1998', 'College founded with three engineering branches.'],
  ['2006', 'Achieved autonomous status and NAAC accreditation.'],
  ['2015', 'Launched research centre and industry incubation lab.'],
  ['2021', 'Introduced AI & ML and Data Science programmes.'],
  ['2026', 'Smart campus with digital management systems.'],
];

export default function About() {
  const { data: faculty, loading } = useFetch(() => facultyApi.list(), []);

  return (
    <>
      <div className="page-hero"><div className="container"><h1>About Us</h1><p className="mb-0 opacity-75">Know more about {COLLEGE.name}</p></div></div>

      <section className="container section pt-3">
        <div className="row g-4 align-items-center">
          <div className="col-lg-6">
            <SectionTitle tag="INTRODUCTION" title={`Welcome to ${COLLEGE.name}`} />
            <p className="text-muted">{COLLEGE.name} is a leading institution dedicated to quality technical education, innovation and character building. For over two decades we have produced graduates who lead in industry, research and entrepreneurship.</p>
            <p className="text-muted">With experienced faculty, modern laboratories and strong industry partnerships, students gain the knowledge, skills and confidence to excel in a rapidly changing world.</p>
          </div>
          <div className="col-lg-6">
            <div className="row g-3">
              <div className="col-sm-6"><motion.div whileHover={{ y: -6 }} className="glass p-4 h-100"><div className="icon-bubble"><FiEye /></div><h5>Our Vision</h5><p className="text-muted small mb-0">To be a globally recognised centre of excellence in engineering education, research and innovation.</p></motion.div></div>
              <div className="col-sm-6"><motion.div whileHover={{ y: -6 }} className="glass p-4 h-100"><div className="icon-bubble"><FiTarget /></div><h5>Our Mission</h5><p className="text-muted small mb-0">To nurture skilled, ethical and socially responsible engineers through quality teaching and research.</p></motion.div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="container section pt-0">
        <SectionTitle tag="OUR JOURNEY" title="College History" />
        <div className="glass p-4">
          {history.map(([year, text]) => (
            <div className="timeline-item d-flex gap-3 align-items-center" key={year}>
              <div className="date-chip" style={{ width: 70 }}><b style={{ fontSize: '1rem' }}>{year}</b></div>
              <div>{text}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="container section pt-0">
        <div className="glass p-4 p-md-5">
          <div className="row g-4 align-items-center">
            <div className="col-md-3 text-center">
              <img className="avatar lg" alt="Principal" src="https://ui-avatars.com/api/?background=7c3aed&color=fff&bold=true&size=256&name=Dr+S+Prasad" />
              <h6 className="mt-3 mb-0">Dr. S. Prasad</h6><small className="text-muted">Principal</small>
            </div>
            <div className="col-md-9">
              <h4 className="gradient-text">Principal's Message</h4>
              <p className="text-muted mb-2">“Education is not just about earning a degree; it is about discovering your potential and using it to serve society. At our college we combine rigorous academics with real-world exposure so that every student graduates ready to lead.”</p>
              <p className="text-muted mb-0">“I invite you to be part of our community and to make the most of every opportunity it offers.”</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container section pt-0">
        <SectionTitle tag="CAMPUS" title="Infrastructure & Facilities" />
        <div className="row g-4">
          {facilities.map((f) => (
            <div className="col-md-6" key={f.title}>
              <motion.div className="glass card-glass d-flex gap-3" initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <div className="icon-bubble flex-shrink-0"><f.icon /></div>
                <div><h5>{f.title}</h5><p className="text-muted small mb-0">{f.text}</p></div>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      <section className="container section pt-0">
        <SectionTitle tag="OUR TEAM" title="Faculty Information" subtitle="Experienced educators and researchers guiding our students." />
        {loading ? <Loader /> : !faculty?.length ? (
          <p className="text-center text-muted">Faculty information will appear here.</p>
        ) : (
          <div className="row g-4">
            {faculty.map((f) => (
              <div className="col-sm-6 col-lg-3" key={f._id}>
                <motion.div className="glass card-glass text-center" whileHover={{ y: -6 }}>
                  <img className="avatar faculty-avatar" alt="" src={`https://ui-avatars.com/api/?background=2563eb&color=fff&bold=true&size=200&name=${encodeURIComponent(f.name)}`} />
                  <h6 className="mb-0">{f.name}</h6>
                  <small className="text-primary d-block">{f.designation}</small>
                  <small className="text-muted d-block">{f.department?.name}</small>
                  <small className="text-muted d-block"><FiUsers className="me-1" />{f.qualification}{f.experience ? ` · ${f.experience} yrs` : ''}</small>
                </motion.div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
