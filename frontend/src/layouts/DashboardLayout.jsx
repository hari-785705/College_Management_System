import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { FiMenu, FiX, FiLogOut, FiSun, FiMoon, FiBell, FiHome } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function DashboardLayout({ title, roleLabel, menuItems = [], accent = 'from-brand-blue to-brand-purple' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, unreadCount } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const notifPath = user?.role === 'admin' ? '/admin/notifications' : user?.role === 'faculty' ? '/faculty/notifications' : '/student/notifications';

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-navy-950 text-slate-200 border-r border-white/10">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/" onClick={() => setSidebarOpen(false)}>
          <BrandLogo light size={34} />
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-white/10">
          <FiX className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3">
        <div className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white bg-gradient-to-r ${accent} inline-flex items-center gap-1.5`}>
          {roleLabel}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? `bg-gradient-to-r ${accent} text-white shadow-md`
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1">
        <Link to="/" className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/10 hover:text-white transition">
          <FiHome className="w-4 h-4" /> Public Website
        </Link>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 transition">
          <FiLogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </div>
  );

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-slate-100 dark:bg-navy-950">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-navy-950/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 w-72 z-10"
            >
              <SidebarContent />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between gap-4 bg-white/85 dark:bg-navy-900/85 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-navy-800">
              <FiMenu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-display font-bold text-navy-900 dark:text-white truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button onClick={toggleTheme} className="p-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-sky-300 hover:scale-105 transition">
              {dark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
            </button>
            <Link to={notifPath} className="relative p-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-200 hover:scale-105 transition">
              <FiBell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
            <div className="hidden sm:flex items-center gap-2.5 pl-2.5 border-l border-slate-200 dark:border-white/10">
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${accent} text-white text-xs font-bold flex items-center justify-center shadow`}>
                {initials}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold text-navy-900 dark:text-white max-w-[140px] truncate">{user?.fullName}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
