import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiKey, FiLock, FiMail, FiPhone, FiShield, FiUser, FiUserPlus } from 'react-icons/fi';
import { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { Spinner } from '../components/Loader.jsx';

const strengthOf = (p) => {
  let score = 0;
  if (p.length >= 8) score += 1;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score += 1;
  if (/[0-9]/.test(p)) score += 1;
  if (/[^A-Za-z0-9]/.test(p)) score += 1;
  return score;
};
const levels = [
  { label: 'Too weak', color: '#ef4444' },
  { label: 'Weak', color: '#ef4444' },
  { label: 'Fair', color: '#f59e0b' },
  { label: 'Good', color: '#3b82f6' },
  { label: 'Strong', color: '#10b981' },
];

const Field = ({ form, errors, set, name, label, icon: Icon, type = 'text', placeholder, children }) => (
  <div className="col-md-6">
    <label className="form-label">{label} *</label>
    <div className="input-icon">
      <Icon className="lead-icon" />
      <input type={type} className={`form-control ${errors[name] ? 'is-invalid' : ''}`} value={form[name]} placeholder={placeholder} onChange={(e) => set(name, e.target.value)} />
      {children}
    </div>
    {errors[name] && <div className="invalid-feedback d-block">{errors[name]}</div>}
  </div>
);

export default function AdminRegister() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', username: '', email: '', mobile: '', password: '', confirmPassword: '', inviteCode: '' });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState({ p: false, c: false });
  const [loading, setLoading] = useState(false);
  const score = useMemo(() => strengthOf(form.password), [form.password]);

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Admin name is required';
    if (!/^[a-zA-Z0-9_.]{3,30}$/.test(form.username)) e.username = 'Username: 3-30 letters, numbers, . or _';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (!/^[0-9]{10}$/.test(form.mobile)) e.mobile = 'Mobile number must be 10 digits';
    if (score < 4) e.password = 'Use 8+ characters with upper & lower case letters, a number and a symbol';
    if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match';
    if (!form.inviteCode.trim()) e.inviteCode = 'Invitation code is required';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      const admin = await register(form);
      toast.success(`Account created. Welcome, ${admin.name}!`);
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="glass auth-card" style={{ maxWidth: 1040 }}>
        <div className="auth-side">
          <FiShield size={50} className="mb-3" />
          <h2>Admin Registration</h2>
          <p className="opacity-75">Administrator accounts are created by invitation only. Enter the invitation code shared by the system owner to continue.</p>
          <ul className="small opacity-75 ps-3 mb-0">
            <li>Passwords are encrypted with bcrypt</li>
            <li>Sessions are protected with JWT</li>
            <li>The first registered admin becomes the super admin</li>
          </ul>
        </div>
        <form className="auth-form" onSubmit={submit} noValidate>
          <h3 className="mb-1">Create admin account</h3>
          <p className="text-muted mb-4">Fill in your details</p>
          <div className="row g-3">
            <Field form={form} errors={errors} set={set} name="name" label="Admin Name" icon={FiUser} placeholder="Full name" />
            <Field form={form} errors={errors} set={set} name="username" label="User (username)" icon={FiUser} placeholder="e.g. admin.rao" />
            <Field form={form} errors={errors} set={set} name="email" label="Email Address" icon={FiMail} type="email" placeholder="you@college.edu" />
            <Field form={form} errors={errors} set={set} name="mobile" label="Mobile Number" icon={FiPhone} placeholder="10-digit number" />
            <Field form={form} errors={errors} set={set} name="password" label="Password" icon={FiLock} type={show.p ? 'text' : 'password'} placeholder="Create a password">
              <button type="button" className="eye" onClick={() => setShow((s) => ({ ...s, p: !s.p }))} aria-label="Toggle password">{show.p ? <FiEyeOff /> : <FiEye />}</button>
            </Field>
            <Field form={form} errors={errors} set={set} name="confirmPassword" label="Confirm Password" icon={FiLock} type={show.c ? 'text' : 'password'} placeholder="Repeat password">
              <button type="button" className="eye" onClick={() => setShow((s) => ({ ...s, c: !s.c }))} aria-label="Toggle confirm password">{show.c ? <FiEyeOff /> : <FiEye />}</button>
            </Field>
            {form.password && (
              <div className="col-12">
                <div className="strength"><div style={{ width: `${(score / 4) * 100}%`, background: levels[score].color }} /></div>
                <small style={{ color: levels[score].color }}>{levels[score].label}</small>
              </div>
            )}
            <div className="col-12">
              <label className="form-label">Invitation Code *</label>
              <div className="input-icon">
                <FiKey className="lead-icon" />
                <input className={`form-control ${errors.inviteCode ? 'is-invalid' : ''}`} value={form.inviteCode} onChange={(e) => set('inviteCode', e.target.value)} placeholder="Provided by the system owner" />
              </div>
              {errors.inviteCode && <div className="invalid-feedback d-block">{errors.inviteCode}</div>}
            </div>
            <div className="col-12">
              <button className="btn btn-gradient w-100 py-2" disabled={loading}>{loading ? <Spinner /> : <><FiUserPlus className="me-2" />Register</>}</button>
            </div>
          </div>
          <p className="text-center text-muted small mt-3 mb-0">Already registered? <Link to="/login" className="fw-semibold">Login</Link></p>
        </form>
      </div>
    </div>
  );
}
