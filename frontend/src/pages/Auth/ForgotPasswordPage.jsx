import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setResult(data);
      if (data.emailStatus === 'sent') toast.success(data.message);
      else toast.info(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md glass-card p-8">
        <h1 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Forgot Password</h1>
        <p className="text-sm text-slate-500 mt-1">Enter your registered email to receive a password reset link.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label-text">Email Address</label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-3 text-slate-400" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field pl-10" placeholder="you@nitm.edu.in" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Processing...' : 'Request Reset Link'}
          </button>
        </form>

        {result && (
          <div className="mt-4 p-4 rounded-xl bg-slate-100 dark:bg-navy-800 text-xs space-y-2">
            <p className="font-semibold">{result.message}</p>
            {result.devResetUrl && (
              <p className="break-all text-brand-purple dark:text-sky-400">
                Dev Reset Link: <a href={result.devResetUrl} className="underline">{result.devResetUrl}</a>
              </p>
            )}
          </div>
        )}
        <Link to="/login" className="block text-center mt-5 text-xs font-semibold text-brand-purple dark:text-sky-400 hover:underline">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}
