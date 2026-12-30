import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { FiAlertTriangle, FiLink, FiCheck, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { IS_GITHUB_PAGES_NO_API, normalizeApiBase, setSavedApiBase } from '../services/api';

export default function PublicLayout() {
  const [showConnect, setShowConnect] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('erp_banner_dismissed') === '1');
  const [apiInput, setApiInput] = useState('');
  const [checking, setChecking] = useState(false);
  const [allowSaveAnyway, setAllowSaveAnyway] = useState(false);

  const handleConnect = async (e) => {
    e.preventDefault();
    const base = normalizeApiBase(apiInput);
    if (!base.startsWith('http')) {
      toast.error('Enter a valid https:// Render or Railway backend URL.');
      return;
    }

    setChecking(true);
    setAllowSaveAnyway(false);
    try {
      // Retry twice to tolerate Render Free Tier cold-start wakeups
      let ok = false;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 12000);
          const resp = await fetch(`${base}/health`, { signal: controller.signal });
          clearTimeout(timer);
          const data = await resp.json();
          if (resp.ok && data?.success) {
            ok = true;
            break;
          }
        } catch {
          if (attempt === 0) toast.info('Waking up Render backend server...');
        }
      }

      if (!ok) {
        setAllowSaveAnyway(true);
        toast.warning('Server is still waking up or blocked by CORS. You can click "Save URL Anyway" or retry in 30s.');
        return;
      }

      setSavedApiBase(base);
      toast.success('Backend connected and saved permanently for this browser!');
      setTimeout(() => window.location.reload(), 400);
    } finally {
      setChecking(false);
    }
  };

  const handleSaveAnyway = () => {
    const base = setSavedApiBase(apiInput);
    if (!base.startsWith('http')) return toast.error('Enter a valid https:// URL.');
    toast.success('Backend URL saved! It will not ask again on this browser.');
    setTimeout(() => window.location.reload(), 400);
  };

  const handleDismiss = () => {
    localStorage.setItem('erp_banner_dismissed', '1');
    setDismissed(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950">
      {IS_GITHUB_PAGES_NO_API && !dismissed && (
        <div className="bg-amber-400 text-navy-950 px-4 py-2 text-xs font-semibold relative">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2.5 pr-7 text-center">
            <span className="inline-flex items-center gap-1.5">
              <FiAlertTriangle className="w-4 h-4 shrink-0" />
              Connect your deployed Render/Railway backend URL once to enable live login & database operations:
            </span>
            <button
              type="button"
              onClick={() => setShowConnect((s) => !s)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-navy-900 text-white hover:bg-navy-800 transition"
            >
              <FiLink className="w-3.5 h-3.5" /> Connect Backend URL
            </button>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            title="Dismiss notice"
            className="absolute right-3 top-2 p-1 rounded-lg hover:bg-black/10 transition"
          >
            <FiX className="w-4 h-4" />
          </button>

          {showConnect && (
            <div className="max-w-2xl mx-auto mt-2.5 space-y-1.5">
              <form onSubmit={handleConnect} className="flex flex-wrap gap-2">
                <input
                  required
                  type="url"
                  value={apiInput}
                  onChange={(e) => setApiInput(e.target.value)}
                  placeholder="https://nexora-college-erp-api.onrender.com"
                  className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg bg-white text-navy-950 text-xs border border-navy-900/20"
                />
                <button type="submit" disabled={checking} className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold inline-flex items-center gap-1">
                  <FiCheck /> {checking ? 'Connecting...' : 'Save & Connect'}
                </button>
                {allowSaveAnyway && (
                  <button type="button" onClick={handleSaveAnyway} className="px-3 py-1.5 rounded-lg bg-navy-900 text-white font-bold">
                    Save URL Anyway
                  </button>
                )}
              </form>
              <p className="text-[11px] text-navy-900/80 text-center">
                Saved once in this browser. To connect permanently across all devices, add <code>VITE_API_URL</code> in GitHub Settings → Actions → Variables and re-run deploy.
              </p>
            </div>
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
