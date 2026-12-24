import AttendanceReports from '../../components/attendance/AttendanceReports.jsx';

export default function Reports() {
  return (
    <>
      <div className="page-head"><div><h2>Reports</h2><p className="text-muted mb-0">Generate attendance reports with charts and export them as CSV</p></div></div>
      <AttendanceReports />
    </>
  );
}
