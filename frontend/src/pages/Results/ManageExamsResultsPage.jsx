import React, { useEffect, useState } from 'react';
import { FiPlus, FiCheckCircle, FiDownload, FiUpload } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getStatusBadgeClass } from '../../utils/formatters';
import { downloadResultPdf } from '../../utils/pdfGenerators';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';

export default function ManageExamsResultsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [examModal, setExamModal] = useState(false);
  const [marksModal, setMarksModal] = useState(false);
  const [examForm, setExamForm] = useState({
    title: '', examCode: '', examType: 'Semester', department: '', year: 2, semester: 3,
    academicYear: '2026-2027', startDate: '2026-12-01', endDate: '2026-12-12',
    subjectCode: 'CS301', subjectName: 'Data Structures & Algorithms', maxInternal: 30, maxExternal: 70, credits: 4,
  });
  const [marksForm, setMarksForm] = useState({
    examinationId: '', studentId: '', subjectCode: 'CS301', subjectName: 'Data Structures & Algorithms',
    internalMarks: 25, externalMarks: 58, practicalMarks: 0, maxTotal: 100, credits: 4,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [eRes, rRes, dRes, sRes] = await Promise.all([
        api.get('/exams'), api.get('/exams/results'), api.get('/departments'), api.get('/students'),
      ]);
      setExams(eRes.data.data || []);
      setResults(rRes.data.data || []);
      setDepartments(dRes.data.data || []);
      setStudents(sRes.data.data || []);
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    try {
      await api.post('/exams', {
        title: examForm.title,
        examCode: examForm.examCode,
        examType: examForm.examType,
        department: examForm.department,
        year: Number(examForm.year),
        semester: Number(examForm.semester),
        academicYear: examForm.academicYear,
        startDate: examForm.startDate,
        endDate: examForm.endDate,
        subjects: [{
          code: examForm.subjectCode,
          name: examForm.subjectName,
          maxInternal: Number(examForm.maxInternal),
          maxExternal: Number(examForm.maxExternal),
          credits: Number(examForm.credits),
        }],
      });
      toast.success('Examination created!');
      setExamModal(false);
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handlePublish = async (id) => {
    try {
      const { data } = await api.post(`/exams/${id}/publish`);
      toast.success(data.message);
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const handleUploadMarks = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/exams/results/marks', {
        examinationId: marksForm.examinationId,
        studentId: marksForm.studentId,
        marks: [{
          subjectCode: marksForm.subjectCode,
          subjectName: marksForm.subjectName,
          internalMarks: Number(marksForm.internalMarks),
          externalMarks: Number(marksForm.externalMarks),
          practicalMarks: Number(marksForm.practicalMarks),
          maxTotal: Number(marksForm.maxTotal),
          credits: Number(marksForm.credits),
        }],
      });
      toast.success(data.message);
      setMarksModal(false);
      loadData();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Examinations & Results</h2>
          <p className="text-sm text-slate-500">Upload marks, auto-compute SGPA & grades, publish locked results, and export PDFs.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setMarksModal(true)} className="btn-secondary"><FiUpload /> Upload Marks</button>
          {isAdmin && <button onClick={() => { setExamForm((f) => ({ ...f, department: departments[0]?._id || '' })); setExamModal(true); }} className="btn-primary"><FiPlus /> Create Exam</button>}
        </div>
      </div>

      {loading ? <Loader /> : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {exams.map((ex) => (
              <div key={ex._id} className="glass-card p-5">
                <div className="flex justify-between items-start mb-2">
                  <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">{ex.examCode}</span>
                  <span className={`badge ${ex.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{ex.isPublished ? 'Published' : 'Draft'}</span>
                </div>
                <h3 className="font-bold text-navy-900 dark:text-white">{ex.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{ex.department?.code} • Sem {ex.semester} • {ex.examType}</p>
                {isAdmin && !ex.isPublished && (
                  <button onClick={() => handlePublish(ex._id)} className="btn-primary w-full mt-4 py-2 text-xs">
                    <FiCheckCircle /> Publish & Notify Students
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="table-shell">
            <table className="erp-table">
              <thead><tr><th>Student</th><th>Examination</th><th>Obtained</th><th>Percentage</th><th>SGPA</th><th>Status</th><th className="text-right">Grade Card</th></tr></thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r._id}>
                    <td><p className="font-semibold">{r.student?.fullName}</p><p className="text-xs font-mono text-slate-500">{r.student?.rollNumber}</p></td>
                    <td className="text-xs">{r.examination?.title}</td>
                    <td>{r.totalObtained} / {r.totalMax}</td>
                    <td className="font-semibold">{r.percentage}%</td>
                    <td className="font-bold text-brand-purple dark:text-sky-300">{r.sgpa}</td>
                    <td><span className={`badge ${getStatusBadgeClass(r.overallStatus)}`}>{r.overallStatus}</span></td>
                    <td className="text-right"><button onClick={() => downloadResultPdf(r)} className="p-2 rounded-lg text-brand-purple hover:bg-purple-50"><FiDownload /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal isOpen={examModal} onClose={() => setExamModal(false)} title="Create Examination">
        <form onSubmit={handleCreateExam} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Exam Code *</label><input required value={examForm.examCode} onChange={(e) => setExamForm({ ...examForm, examCode: e.target.value })} className="input-field" placeholder="SEM26-CSE-S3" /></div>
            <div><label className="label-text">Type</label><select value={examForm.examType} onChange={(e) => setExamForm({ ...examForm, examType: e.target.value })} className="input-field"><option>Semester</option><option>Midterm</option><option>Internal</option><option>Practical</option></select></div>
          </div>
          <div><label className="label-text">Exam Title *</label><input required value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} className="input-field" /></div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div><label className="label-text">Department</label><select value={examForm.department} onChange={(e) => setExamForm({ ...examForm, department: e.target.value })} className="input-field">{departments.map((d) => <option key={d._id} value={d._id}>{d.code}</option>)}</select></div>
            <div><label className="label-text">Year</label><input type="number" min={1} max={4} value={examForm.year} onChange={(e) => setExamForm({ ...examForm, year: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Semester</label><input type="number" min={1} max={8} value={examForm.semester} onChange={(e) => setExamForm({ ...examForm, semester: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Start Date</label><input type="date" value={examForm.startDate} onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">End Date</label><input type="date" value={examForm.endDate} onChange={(e) => setExamForm({ ...examForm, endDate: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Primary Subject Code</label><input value={examForm.subjectCode} onChange={(e) => setExamForm({ ...examForm, subjectCode: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Primary Subject Name</label><input value={examForm.subjectName} onChange={(e) => setExamForm({ ...examForm, subjectName: e.target.value })} className="input-field" /></div>
          </div>
          <button type="submit" className="btn-primary w-full">Create Examination</button>
        </form>
      </Modal>

      <Modal isOpen={marksModal} onClose={() => setMarksModal(false)} title="Upload Student Marks">
        <form onSubmit={handleUploadMarks} className="space-y-4">
          <div><label className="label-text">Examination *</label>
            <select required value={marksForm.examinationId} onChange={(e) => setMarksForm({ ...marksForm, examinationId: e.target.value })} className="input-field">
              <option value="">Select Examination</option>
              {exams.map((ex) => <option key={ex._id} value={ex._id}>{ex.examCode} — {ex.title} {ex.isPublished ? '(Published)' : ''}</option>)}
            </select>
          </div>
          <div><label className="label-text">Student *</label>
            <select required value={marksForm.studentId} onChange={(e) => setMarksForm({ ...marksForm, studentId: e.target.value })} className="input-field">
              <option value="">Select Student</option>
              {students.map((s) => <option key={s._id} value={s._id}>{s.rollNumber} — {s.fullName}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-text">Subject Code</label><input required value={marksForm.subjectCode} onChange={(e) => setMarksForm({ ...marksForm, subjectCode: e.target.value.toUpperCase() })} className="input-field" /></div>
            <div><label className="label-text">Subject Name</label><input required value={marksForm.subjectName} onChange={(e) => setMarksForm({ ...marksForm, subjectName: e.target.value })} className="input-field" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label-text">Internal</label><input type="number" min={0} value={marksForm.internalMarks} onChange={(e) => setMarksForm({ ...marksForm, internalMarks: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">External</label><input type="number" min={0} value={marksForm.externalMarks} onChange={(e) => setMarksForm({ ...marksForm, externalMarks: e.target.value })} className="input-field" /></div>
            <div><label className="label-text">Practical</label><input type="number" min={0} value={marksForm.practicalMarks} onChange={(e) => setMarksForm({ ...marksForm, practicalMarks: e.target.value })} className="input-field" /></div>
          </div>
          <button type="submit" className="btn-primary w-full">Save Marks & Calculate GPA</button>
        </form>
      </Modal>
    </div>
  );
}
