import React from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiMail, FiPhone, FiArrowRight } from 'react-icons/fi';
import { FaLinkedinIn, FaTwitter, FaInstagram, FaYoutube } from 'react-icons/fa';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <BrandLogo light size={40} />
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              A premier autonomous engineering & management institution uniting cutting-edge research, industry placements, and an intelligent unified ERP campus.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[FaLinkedinIn, FaTwitter, FaInstagram, FaYoutube].map((Icon, i) => (
                <a key={i} href="#social" onClick={(e) => e.preventDefault()} className="w-9 h-9 rounded-xl bg-white/5 hover:bg-brand-purple border border-white/10 flex items-center justify-center transition">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                ['/', 'Home'],
                ['/about', 'About Us'],
                ['/courses', 'Courses & Programs'],
                ['/students', 'Student Directory'],
                ['/faculty-directory', 'Faculty Profiles'],
                ['/attendance', 'Attendance Analytics'],
                ['/compiler', 'Coding Lab (C / Java / Python / SQL)'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="inline-flex items-center gap-1.5 hover:text-sky-300 transition">
                    <FiArrowRight className="w-3.5 h-3.5 text-brand-sky" /> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white mb-4">Campus Portals</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/login" state={{ role: 'admin' }} className="hover:text-sky-300 transition">Administrator Login</Link></li>
              <li><Link to="/login" state={{ role: 'faculty' }} className="hover:text-sky-300 transition">Faculty Portal Login</Link></li>
              <li><Link to="/login" state={{ role: 'student' }} className="hover:text-sky-300 transition">Student Portal Login</Link></li>
              <li><Link to="/admin-register" className="hover:text-sky-300 transition">Admin Registration (Invite-Only)</Link></li>
              <li><Link to="/contact" className="hover:text-sky-300 transition">Admissions & Enquiries</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white mb-4">Contact Campus</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <FiMapPin className="w-4 h-4 text-sky-400 mt-1 shrink-0" />
                <span>Knowledge Corridor, HITEC City, Hyderabad, Telangana 500081, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FiPhone className="w-4 h-4 text-sky-400 shrink-0" />
                <span>+91 40 2345 6789</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FiMail className="w-4 h-4 text-sky-400 shrink-0" />
                <span>info@nitm.edu.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Nexora Institute of Technology & Management. All rights reserved.</p>
          <p>Powered by Smart College Management ERP v2.0</p>
        </div>
      </div>
    </footer>
  );
}
