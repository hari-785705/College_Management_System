import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { FiAlertTriangle, FiLink, FiCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { IS_GITHUB_PAGES_NO_API, normalizeApiBase } from '../services/api';

export default function PublicLayout() {
  const [showConnect, setShowConnect] = useState(false);
  const [apiInput, setApiInput] = useState('');
  const [checking, setChecking] = useState(false);

  const handleConnect = async (e) => {
    e.preventDefault();
    const base = normalizeApiBase(apiInput);
    if (!base.startsWith('http')) {
      toast.error('Enter a valid https:// backend URL');
      return;
    }
    setChecking(true);
    try {
      const resp = await fetch(`${base}/health`);
      const data = await resp.json();
      if (!resp.ok || !data?.success) throw new Error('Health check failed');
      localStorage.setItem('erp_api_url', base);
      toast.success('Connected to backend API! Reloading...');
      setTimeout(() => window.location.reload(), 600);
    } catch {
      toast.error('Could not reach /api/health at that URL. Ensure the backend is running and allows CORS.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950">
      {IS_GITHUB_PAGES_NO_API && (
        <div className="bg-amber-400 text-navy-950 px-4 py-2.5 text-xs font-semibold">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-3 text-center">
            <span className="inline-flex items-center gap-1.5">
              <FiAlertTriangle className="w-4 h-4 shrink-0" />
              GitHub Pages hosts static frontend files only. Connect your deployed Render/Railway backend URL to enable live login & database operations.
            </span>
            <button
              type="button"
              onClick={() => setShowConnect((s) => !s)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-navy-900 text-white hover:bg-navy-800 transition"
            >
              <FiLink className="w-3.5 h-3.5" /> Connect Backend URL
            </button>
          </div>
          {showConnect && (
            <form onSubmit={handleConnect} className="max-w-xl mx-auto mt-2.5 flex gap-2">
              <input
                required
                type="url"
                value={apiInput}
                onChange={(e) => setApiInput(e.target.value)}
                placeholder="https://nexora-college-erp-api.onrender.com"
                className="flex-1 px-3 py-1.5 rounded-lg bg-white text-navy-950 text-xs border border-navy-900/20"
              />
              <button type="submit" disabled={checking} className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold inline-flex items-center gap-1">
                <FiCheck /> {checking ? 'Verifying...' : 'Save & Connect'}
              </button>
            </form>
          )}
        </div>
      )}
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
