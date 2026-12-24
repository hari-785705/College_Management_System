import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiEye, FiInbox, FiSearch, FiTrash2 } from 'react-icons/fi';
import { formatDate } from '../../constants';
import { attendanceApi, departmentsApi, errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import Modal from '../Modal.jsx';
import ConfirmDialog from '../ConfirmDialog.jsx';
import Loader from '../Loader.jsx';

const counts = (s) => {
  const present = s.records.filter((r) => r.status === 'Present').length;
  const total = s.records.length;
  return { present, absent: total - present, total, pct: total ? Math.round((present / total) * 1000) / 10 : 0 };
};

export default function AttendanceHistory() {
  const { data: departments } = useFetch(() => departmentsApi.list(), []);
  const [filters, setFilters] = useState({ department: '', subject: '', from: '', to: '' });
  const [applied, setApplied] = useState(filters);
  const { data, loading, error, reload } = useFetch(() => attendanceApi.list(applied), [applied]);
  const [view, setView] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const set = (k, v) => setFilters((p) => ({ ...p, [k]: v }));

  useEffect(() => { setApplied(filters); /* eslint-disable-next-line */ }, []);

  const remove = async () => {
    setDeleting(true);
    try {
      await attendanceApi.remove(toDelete._id);
      toast.success('Attendance record deleted');
      setToDelete(null);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="glass toolbar">
        <div className="row g-2 align-items-end">
          <div className="col-md-3"><label className="form-label">Department</label>
            <select className="form-select" value={filters.department} onChange={(e) => set('department', e.target.value)}>
              <option value="">All departments</option>
              {(departments || []).map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-md-3"><label className="form-label">Subject</label><input className="form-control" value={filters.subject} onChange={(e) => set('subject', e.target.value)} placeholder="Exact subject name" /></div>
          <div className="col-6 col-md-2"><label className="form-label">From</label><input type="date" className="form-control" value={filters.from} onChange={(e) => set('from', e.target.value)} /></div>
          <div className="col-6 col-md-2"><label className="form-label">To</label><input type="date" className="form-control" value={filters.to} onChange={(e) => set('to', e.target.value)} /></div>
          <div className="col-md-2"><button className="btn btn-gradient w-100" onClick={() => setApplied({ ...filters })}><FiSearch className="me-1" />Filter</button></div>
        </div>
      </div>

      <div className="glass overflow-hidden">
        {loading ? <Loader /> : error ? <div className="empty-state text-danger">{error}</div> : !data?.length ? (
          <div className="empty-state"><FiInbox /><div>No attendance history found</div></div>
        ) : (
          <div className="table-responsive">
            <table className="table table-glass align-middle">
              <thead><tr><th>Date</th><th>Department</th><th>Year / Sem</th><th>Subject</th><th>Present</th><th>Absent</th><th>%</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {data.map((s) => {
                  const c = counts(s);
                  return (
                    <tr key={s._id}>
                      <td>{formatDate(s.date)}</td>
                      <td><span className="badge-soft badge-purple">{s.department?.code}</span></td>
                      <td>Y{s.year} / S{s.semester}</td>
                      <td>{s.subject}</td>
                      <td className="text-success fw-semibold">{c.present}</td>
                      <td className="text-danger fw-semibold">{c.absent}</td>
                      <td><span className={`badge-soft ${c.pct >= 75 ? 'badge-green' : 'badge-red'}`}>{c.pct}%</span></td>
                      <td className="text-end text-nowrap">
                        <button className="icon-btn view me-1" title="View" onClick={() => setView(s)}><FiEye /></button>
                        <button className="icon-btn del" title="Delete" onClick={() => setToDelete(s)}><FiTrash2 /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!view} size="lg" title={view ? `${view.subject} · ${formatDate(view.date)}` : ''} onClose={() => setView(null)} footer={<button className="btn btn-light" onClick={() => setView(null)}>Close</button>}>
        {view && (
          <div className="table-responsive" style={{ maxHeight: 420 }}>
            <table className="table table-glass">
              <thead><tr><th>Roll No</th><th>Name</th><th>Status</th></tr></thead>
              <tbody>
                {view.records.filter((r) => r.student).map((r) => (
                  <tr key={r.student._id}>
                    <td>{r.student.rollNumber}</td><td>{r.student.fullName}</td>
                    <td><span className={`badge-soft ${r.status === 'Present' ? 'badge-green' : 'badge-red'}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} message="Delete this attendance sheet? This cannot be undone." loading={deleting} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
