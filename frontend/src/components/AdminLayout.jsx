import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiBarChart2, FiBell, FiBookOpen, FiCheckSquare, FiGrid, FiHome, FiLayers, FiLogOut, FiMenu, FiSettings, FiUserCheck, FiUsers } from 'react-icons/fi';
import logo from '../assets/logo.svg';
import { COLLEGE } from '../constants';
import { useAuth } from '../context/AuthContext.jsx';
import PageTransition from './PageTransition.jsx';

const items = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/students', label: 'Manage Students', icon: FiUsers },
  { to: '/admin/courses', label: 'Manage Courses', icon: FiBookOpen },
  { to: '/admin/attendance', label: 'Manage Attendance', icon: FiCheckSquare },
  { to: '/admin/departments', label: 'Manage Departments', icon: FiLayers },
  { to: '/admin/faculty', label: 'Manage Faculty', icon: FiUserCheck },
  { to: '/admin/announcements', label: 'Announcements', icon: FiBell },
  { to: '/admin/reports', label: 'Reports', icon: FiBarChart2 },
  { to: '/admin/settings', label: 'Settings', icon: FiSettings },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { admin, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="admin-shell">
      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Link to="/" className="brand">
          <img src={logo} alt="logo" />
          <span>{COLLEGE.short} Admin<small>COLLEGE MANAGEMENT</small></span>
        </Link>
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
        <button
          className="side-link mt-2"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          <FiLogOut size={18} /> Logout
        </button>
      </aside>

      <div className="admin-main">
        <header className="admin-top">
          <div className="d-flex align-items-center gap-3">
            <button className="btn btn-soft d-lg-none" onClick={() => setOpen(true)} aria-label="Open menu"><FiMenu /></button>
            <Link to="/" className="btn btn-soft btn-sm d-none d-sm-inline-flex align-items-center gap-1"><FiHome /> Website</Link>
          </div>
          <div className="d-flex align-items-center gap-2">
            <div className="text-end lh-1">
              <div className="fw-semibold" style={{ fontSize: '.9rem' }}>{admin?.name}</div>
              <small className="text-muted">{admin?.role === 'superadmin' ? 'Super Admin' : 'Admin'}</small>
            </div>
            <img className="avatar" alt="" src={`https://ui-avatars.com/api/?background=7c3aed&color=fff&bold=true&name=${encodeURIComponent(admin?.name || 'A')}`} />
          </div>
        </header>
        <div className="admin-content">
          <PageTransition key={pathname}>
            <Outlet />
          </PageTransition>
        </div>
      </div>
    </div>
  );
}
