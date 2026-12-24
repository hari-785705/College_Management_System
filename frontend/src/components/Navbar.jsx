import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiGrid, FiLogIn, FiLogOut, FiMenu, FiUserPlus, FiX } from 'react-icons/fi';
import logo from '../assets/logo.svg';
import { COLLEGE } from '../constants';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/courses', label: 'Courses' },
  { to: '/students', label: 'Students' },
  { to: '/attendance', label: 'Attendance' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const Actions = ({ className = '' }) => (
    <div className={`d-flex gap-2 align-items-center ${className}`}>
      {isAuthenticated ? (
        <>
          <Link to="/admin" className="btn btn-soft btn-sm px-3 py-2"><FiGrid className="me-1" /> Dashboard</Link>
          <button className="btn btn-gradient btn-sm px-3 py-2" onClick={handleLogout}><FiLogOut className="me-1" /> Logout</button>
        </>
      ) : (
        <>
          <Link to="/admin-register" className="btn btn-soft btn-sm px-3 py-2"><FiUserPlus className="me-1" /> Admin Register</Link>
          <Link to="/login" className="btn btn-gradient btn-sm px-3 py-2"><FiLogIn className="me-1" /> Login</Link>
        </>
      )}
    </div>
  );

  return (
    <nav className="cms-nav">
      <div className="container inner">
        <Link to="/" className="brand">
          <motion.img src={logo} alt="logo" whileHover={{ rotate: 10, scale: 1.08 }} />
          <span>{COLLEGE.name}<small>{COLLEGE.tagline.toUpperCase()}</small></span>
        </Link>

        <div className="nav-links desktop">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `nav-link-cms ${isActive ? 'active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
        </div>
        <div className="nav-actions desktop"><Actions /></div>

        <button className="burger" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <FiX /> : <FiMenu />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="mobile-menu" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `nav-link-cms ${isActive ? 'active' : ''}`}>
                {l.label}
              </NavLink>
            ))}
            <div className="p-3"><Actions className="flex-wrap" /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
