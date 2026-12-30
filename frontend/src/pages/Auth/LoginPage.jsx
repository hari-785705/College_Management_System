import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff, FiLock, FiMail, FiShield, FiUser, FiBookOpen } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';
import BrandLogo from '../../components/BrandLogo';

const roles = [
  { id: 'admin', label: 'Admin', icon: FiShield, placeholder: 'admin@nitm.edu.in or username', demo: 'admin@nitm.edu.in / Admin@12345' },
  { id: 'faculty', label: 'Faculty', icon: FiBookOpen, placeholder: 'ananya.rao@nitm.edu.in', demo: 'ananya.rao@nitm.edu.in / Faculty@12345' },
  { id: 'student', label: 'Student', icon: FiUser, placeholder: 'CSE25001 or student@nitm.edu.in', demo: 'CSE25001 / Student@12345' },
];

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState(location.state?.role || 'student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const currentRole = roles.find((r) => r.id === role);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login({ identifier, password, role });
      toast.success(`Welcome back, ${user.fullName}!`);
      const target = user.role === 'admin' ? '/admin' : user.role === 'faculty' ? '/faculty' : '/student';
      navigate(target, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[88vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-slate-100 via-blue-50 to-purple-50 dark:from-navy-950 dark:via-navy-900 dark:to-navy-950">
      <div className="w-full max-w-4xl grid md:grid-cols-5 glass-card overflow-hidden shadow-2xl">
        <div className="md:col-span-2 bg-brand-gradient text-white p-8 flex flex-col justify-between">
          <div>
            <BrandLogo light size={38} />
            <h2 className="mt-8 text-2xl font-display font-bold leading-snug">Unified Campus ERP Login</h2>
            <p className="mt-2 text-sm text-sky-100/80">
              Secure role-based portal protected by JWT authentication and bcrypt encryption.
            </p>
          </div>
          <div className="mt-8 p-4 rounded-2xl bg-white/10 backdrop-blur border border-white/15 text-xs space-y-2">
            <p className="font-bold uppercase tracking-wider text-sky-200">Sample Dev Credentials</p>
            {roles.map((r) => (
              <div key={r.id}>
                <span className="font-bold text-white">{r.label}:</span>{' '}
                <span className="text-sky-100/90 font-mono text-[11px]">{r.demo}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-3 p-8 sm:p-10">
          <h1 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Sign In</h1>
          <p className="text-sm text-slate-500 mt-1">Choose your role and enter your credentials</p>

          <div className="mt-6 grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-navy-800">
            {roles.map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition ${
                    role === r.id
                      ? 'bg-white dark:bg-navy-950 text-brand-purple dark:text-sky-300 shadow'
                      : 'text-slate-600 dark:text-slate-400 hover:text-navy-900'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {r.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-text">
                {role === 'student' ? 'Roll Number or Email' : role === 'faculty' ? 'Faculty Email' : 'Admin Email or Username'}
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={currentRole.placeholder}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  required
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                />
                <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600">
                  {showPw ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <Link to="/forgot-password" className="font-semibold text-brand-purple dark:text-sky-400 hover:underline">
                Forgot password?
              </Link>
              <Link to="/admin-register" className="text-slate-500 hover:text-navy-900 dark:hover:text-white">
                Admin Invite Register →
              </Link>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Signing in...' : `Login to ${currentRole.label} Dashboard`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
