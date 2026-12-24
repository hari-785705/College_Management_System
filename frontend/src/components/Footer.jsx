import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTwitter, FaYoutube } from 'react-icons/fa';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import { COLLEGE } from '../constants';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <h5>{COLLEGE.name}</h5>
            <p className="small">{COLLEGE.tagline}. Building tomorrow's engineers with strong academics, research and industry exposure.</p>
            <div className="social">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF /></a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter"><FaTwitter /></a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedinIn /></a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube"><FaYoutube /></a>
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <h5>Quick Links</h5>
            <ul className="list-unstyled small">
              <li className="mb-2"><Link to="/">Home</Link></li>
              <li className="mb-2"><Link to="/about">About</Link></li>
              <li className="mb-2"><Link to="/courses">Courses</Link></li>
              <li className="mb-2"><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>
          <div className="col-6 col-lg-2">
            <h5>Portal</h5>
            <ul className="list-unstyled small">
              <li className="mb-2"><Link to="/login">Admin Login</Link></li>
              <li className="mb-2"><Link to="/admin-register">Admin Register</Link></li>
              <li className="mb-2"><Link to="/students">Students</Link></li>
              <li className="mb-2"><Link to="/attendance">Attendance</Link></li>
            </ul>
          </div>
          <div className="col-lg-4">
            <h5>Contact</h5>
            <p className="small mb-2"><FiMapPin className="me-2" />{COLLEGE.address}</p>
            <p className="small mb-2"><FiPhone className="me-2" /><a href={`tel:${COLLEGE.phone.replace(/\s/g, '')}`}>{COLLEGE.phone}</a></p>
            <p className="small mb-2"><FiMail className="me-2" /><a href={`mailto:${COLLEGE.email}`}>{COLLEGE.email}</a></p>
          </div>
        </div>
        <hr style={{ borderColor: 'rgba(255,255,255,.15)' }} className="mt-4" />
        <p className="text-center small mb-0">© {new Date().getFullYear()} {COLLEGE.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
