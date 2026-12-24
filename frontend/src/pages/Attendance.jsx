import { useState } from 'react';
import { FiBarChart2, FiCheckSquare, FiClock } from 'react-icons/fi';
import MarkAttendance from '../components/attendance/MarkAttendance.jsx';
import AttendanceHistory from '../components/attendance/AttendanceHistory.jsx';
import AttendanceReports from '../components/attendance/AttendanceReports.jsx';

const tabs = [
  { id: 'mark', label: 'Mark Attendance', icon: FiCheckSquare },
  { id: 'history', label: 'History', icon: FiClock },
  { id: 'reports', label: 'Reports', icon: FiBarChart2 },
];

export default function Attendance({ embedded = false }) {
  const [tab, setTab] = useState('mark');

  return (
    <>
      {embedded ? (
        <div className="page-head"><div><h2>Manage Attendance</h2><p className="text-muted mb-0">Mark, review and report attendance</p></div></div>
      ) : (
        <div className="page-hero"><div className="container"><h1>Attendance</h1><p className="mb-0 opacity-75">Interactive attendance management</p></div></div>
      )}
      <div className={embedded ? '' : 'container pb-5'}>
        <div className="tab-bar">
          {tabs.map((t) => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}><t.icon /> {t.label}</button>
          ))}
        </div>
        {tab === 'mark' && <MarkAttendance />}
        {tab === 'history' && <AttendanceHistory />}
        {tab === 'reports' && <AttendanceReports />}
      </div>
    </>
  );
}
