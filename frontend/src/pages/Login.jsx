import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiLock, FiLogIn, FiMail } from 'react-icons/fi';
import { FaGraduationCap } from 'react-icons/fa';
import { COLLEGE } from '../constants';
import { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { Spinner } from '../components/Loader.jsx';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const admin = await login(form);
      toast.success(`Welcome back, ${admin.name}!`);
      navigate(location.state?.from?.pathname || '/admin', { replace: true });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="glass auth-card">
        <div className="auth-side">
          <FaGraduationCap size={54} className="mb-3" />
          <h2>Admin Portal</h2>
          <p className="opacity-75">Sign in to manage students, courses, attendance and announcements for {COLLEGE.name}.</p>
        </div>
        <form className="auth-form" onSubmit={submit} noValidate>
          <h3 className="mb-1">Welcome back</h3>
          <p className="text-muted mb-4">Login with your administrator account</p>

          <div className="mb-3">
            <label className="form-label">Email address</label>
            <div className="input-icon"><FiMail className="lead-icon" /><input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="admin@college.edu" /></div>
            {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
          </div>
          <div className="mb-4">
            <label className="form-label">Password</label>
            <div className="input-icon">
              <FiLock className="lead-icon" />
              <input type={show ? 'text' : 'password'} className={`form-control ${errors.password ? 'is-invalid' : ''}`} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" />
              <button type="button" className="eye" onClick={() => setShow(!show)} aria-label="Toggle password">{show ? <FiEyeOff /> : <FiEye />}</button>
            </div>
            {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
          </div>
          <button className="btn btn-gradient w-100 py-2" disabled={loading}>{loading ? <Spinner /> : <><FiLogIn className="me-2" />Login</>}</button>
          <p className="text-center text-muted small mt-3 mb-0">Have an invitation code? <Link to="/admin-register" className="fw-semibold">Register as admin</Link></p>
        </form>
      </div>
    </div>
  );
}
