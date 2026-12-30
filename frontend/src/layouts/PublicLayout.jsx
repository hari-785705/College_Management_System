import React from 'react';
import { Outlet } from 'react-router-dom';
import { FiAlertTriangle } from 'react-icons/fi';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { IS_GITHUB_PAGES_NO_API } from '../services/api';

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950">
      {IS_GITHUB_PAGES_NO_API && (
        <div className="bg-amber-500 text-navy-950 px-4 py-2 text-xs font-semibold text-center flex items-center justify-center gap-2">
          <FiAlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Static GitHub Pages Preview: Backend API is not configured yet (<code>VITE_API_URL</code> unset). Deploy <code>backend/</code> + MongoDB Atlas and add <code>VITE_API_URL</code> in GitHub Repository Variables to enable live login and database features.
          </span>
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
