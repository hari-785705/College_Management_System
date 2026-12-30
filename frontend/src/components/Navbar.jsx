import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiSun, FiMoon, FiLogIn, FiUserPlus, FiLayout, FiDownload } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from './BrandLogo';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/courses', label: 'Courses' },
  { to: '/students', label: 'Students' },
  { to: '/faculty-directory', label: 'Faculty' },
  { to: '/attendance', label: 'Attendance' },
  { to: '/compiler', label: 'Coding Lab' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const { dark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    const onInstallPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onInstallPrompt);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('beforeinstallprompt', onInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'faculty' ? '/faculty' : '/student';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 dark:bg-navy-950/90 backdrop-blur-xl shadow-md border-b border-slate-200/80 dark:border-white/10'
          : 'bg-white/75 dark:bg-navy-950/75 backdrop-blur-lg border-b border-slate-200/40 dark:border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">
          <Link to="/" className="shrink-0">
            <BrandLogo size={38} />
          </Link>

          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-brand-purple dark:text-sky-300 bg-purple-50 dark:bg-white/10'
                      : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            {installPrompt && (
              <button
                onClick={handleInstallApp}
                title="Install Nexora ERP App"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition"
              >
                <FiDownload className="w-3.5 h-3.5" /> Install App
              </button>
            )}
            <button
              onClick={toggleTheme}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-sky-300 hover:scale-105 transition"
            >
              {dark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
            </button>

            {user ? (
              <button onClick={() => navigate(dashboardPath)} className="btn-primary py-2 px-4">
                <FiLayout className="w-4 h-4" />
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard
              </button>
            ) : (
              <>
                <Link to="/login" className="btn-secondary py-2 px-4">
                  <FiLogIn className="w-4 h-4" /> Login
                </Link>
                <Link to="/admin-register" className="btn-primary py-2 px-4">
                  <FiUserPlus className="w-4 h-4" /> Admin Register
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button onClick={toggleTheme} className="p-2 rounded-xl bg-slate-100 dark:bg-navy-800">
              {dark ? <FiSun className="w-4 h-4 text-sky-300" /> : <FiMoon className="w-4 h-4 text-navy-900" />}
            </button>
            <button onClick={() => setOpen((o) => !o)} className="p-2 rounded-xl bg-slate-100 dark:bg-navy-800">
              {open ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950"
          >
            <div className="px-4 py-4 space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `block px-4 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-purple-50 dark:bg-white/10 text-brand-purple dark:text-sky-300'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-3 flex flex-col gap-2 border-t border-slate-200 dark:border-white/10">
                {user ? (
                  <Link to={dashboardPath} onClick={() => setOpen(false)} className="btn-primary w-full">
                    <FiLayout className="w-4 h-4" /> Open Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary w-full">
                      <FiLogIn className="w-4 h-4" /> Login
                    </Link>
                    <Link to="/admin-register" onClick={() => setOpen(false)} className="btn-primary w-full">
                      <FiUserPlus className="w-4 h-4" /> Admin Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
