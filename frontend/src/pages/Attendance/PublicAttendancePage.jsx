import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { FiCheckCircle, FiLayers, FiTrendingUp } from 'react-icons/fi';
import api from '../../services/api';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import PageTransition from '../../components/PageTransition';

const COLORS = ['#2563EB', '#6D28D9', '#0EA5E9', '#7C3AED', '#06B6D4', '#1F4287', '#4F46E5', '#0284C7'];

export default function PublicAttendancePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/attendance/public-stats')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageTransition>
      <section className="bg-brand-gradient text-white py-16 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-sky-300">Live Campus Insights</span>
            <h1 className="mt-2 text-4xl font-display font-extrabold">Attendance Overview</h1>
            <p className="mt-2 text-sky-100/85">Department-level attendance analytics. Sign in to mark or view individual attendance reports.</p>
          </div>
          <Link to="/login" className="btn-secondary bg-white/10 border-white/25 text-white hover:bg-white/20">
            Mark / View My Attendance →
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? <Loader /> : (
          <div className="space-y-8">
            <div className="grid sm:grid-cols-3 gap-6">
              <StatCard icon={FiTrendingUp} label="Campus Avg Attendance" value={`${data?.overallPercentage || 0}%`} color="from-emerald-500 to-teal-600" />
              <StatCard icon={FiLayers} label="Recorded Sessions" value={data?.totalSheets || 0} color="from-brand-blue to-indigo-600" />
              <StatCard icon={FiCheckCircle} label="Departments Tracked" value={data?.byDepartment?.length || 0} color="from-brand-purple to-violet-600" />
            </div>

            <div className="glass-card p-6">
              <h2 className="text-lg font-display font-bold text-navy-900 dark:text-white mb-6">Attendance Percentage by Department</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.byDepartment || []}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="department" />
                    <YAxis domain={[0, 100]} unit="%" />
                    <Tooltip formatter={(val) => [`${val}%`, 'Attendance']} />
                    <Bar dataKey="percentage" radius={[10, 10, 0, 0]}>
                      {(data?.byDepartment || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
