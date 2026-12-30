const Examination = require('../models/Examination');
const Result = require('../models/Result');
const Student = require('../models/Student');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { computeResultSummary } = require('../utils/gradeCalculator');
const { sendNotification } = require('../services/emailService');
const { logAudit } = require('../utils/audit');

const listExams = asyncHandler(async (req, res) => {
  const { department, semester, academicYear } = req.query;
  const filter = {};
  if (req.user.role === 'student') {
    filter.department = req.profile.department?._id || req.profile.department;
    filter.isPublished = true;
  } else if (req.user.role === 'faculty') {
    const deptIds = [...new Set((req.profile.assignedClasses || []).map((c) => String(c.department)))];
    if (deptIds.length > 0) filter.department = { $in: deptIds };
    else return res.json({ success: true, data: [] });
  }
  if (department && req.user.role === 'admin') filter.department = department;
  if (semester) filter.semester = Number(semester);
  if (academicYear) filter.academicYear = academicYear;

  const data = await Examination.find(filter)
    .populate('department', 'name code')
    .sort({ createdAt: -1 });
  res.json({ success: true, data });
});

const createExam = asyncHandler(async (req, res) => {
  const exam = await Examination.create({ ...req.body, createdBy: req.user._id });
  const populated = await Examination.findById(exam._id).populate('department', 'name code');
  await logAudit({ req, action: 'CREATE', resource: 'Examination', resourceId: exam._id, details: exam.examCode });
  res.status(201).json({ success: true, data: populated, message: 'Examination created successfully.' });
});

const updateExam = asyncHandler(async (req, res) => {
  const exam = await Examination.findById(req.params.id);
  if (!exam) throw new AppError('Examination not found', 404);
  if (exam.isPublished && req.body.isPublished === undefined) {
    throw new AppError('Published examinations cannot be modified directly. Unpublish first if authorized.', 403);
  }
  Object.assign(exam, req.body);
  await exam.save();
  const populated = await Examination.findById(exam._id).populate('department', 'name code');
  await logAudit({ req, action: 'UPDATE', resource: 'Examination', resourceId: exam._id, details: exam.examCode });
  res.json({ success: true, data: populated, message: 'Examination updated.' });
});

const deleteExam = asyncHandler(async (req, res) => {
  const exam = await Examination.findByIdAndDelete(req.params.id);
  if (!exam) throw new AppError('Examination not found', 404);
  await Result.deleteMany({ examination: exam._id });
  await logAudit({ req, action: 'DELETE', resource: 'Examination', resourceId: exam._id, details: exam.examCode });
  res.json({ success: true, message: 'Examination and linked results deleted.' });
});

// Publish results and notify students
const publishExam = asyncHandler(async (req, res) => {
  const exam = await Examination.findById(req.params.id);
  if (!exam) throw new AppError('Examination not found', 404);

  exam.isPublished = true;
  exam.publishedAt = new Date();
  exam.publishedBy = req.user._id;
  await exam.save();

  const results = await Result.find({ examination: exam._id }).populate('student', 'fullName email user rollNumber');
  for (const r of results) {
    r.isPublished = true;
    r.publishedAt = new Date();
    await r.save();
    if (r.student) {
      await sendNotification({
        recipientUser: r.student.user,
        recipientEmail: r.student.email,
        recipientRole: 'student',
        title: `Results Published — ${exam.title}`,
        message: `Dear ${r.student.fullName}, your results for ${exam.title} are now live!\nSGPA: ${r.sgpa} | Percentage: ${r.percentage}% | Status: ${r.overallStatus}`,
        type: 'result_published',
        channel: 'both',
        link: '/student/results',
      });
    }
  }

  await logAudit({ req, action: 'EXAM_PUBLISHED', resource: 'Examination', resourceId: exam._id, details: `${exam.examCode} (${results.length} results)` });
  res.json({ success: true, message: `Published ${results.length} result(s) for ${exam.title}.` });
});

const uploadResultMarks = asyncHandler(async (req, res) => {
  const { examinationId, studentId, marks } = req.body;
  if (!examinationId || !studentId || !Array.isArray(marks) || marks.length === 0) {
    throw new AppError('Examination, student, and marks array are required.', 400);
  }

  const exam = await Examination.findById(examinationId);
  if (!exam) throw new AppError('Examination not found', 404);

  const student = await Student.findById(studentId);
  if (!student) throw new AppError('Student not found', 404);

  // Prevent unauthorized edits to published results!
  if (exam.isPublished && req.user.role !== 'admin') {
    throw new AppError('Results for this examination are already published and locked.', 403);
  }

  // Scope faculty strictly to assigned subjects
  if (req.user.role === 'faculty') {
    const allowedCodes = new Set(
      (req.profile.assignedClasses || []).map((c) => c.subjectCode.toUpperCase())
    );
    const hasUnauthorized = marks.some((m) => !allowedCodes.has(String(m.subjectCode || '').toUpperCase()));
    if (hasUnauthorized) {
      throw new AppError('You can only upload marks for subjects assigned to you.', 403);
    }
  }

  let existing = await Result.findOne({ examination: exam._id, student: student._id });
  let mergedMarks = marks;

  // If faculty updates only their assigned subject(s), preserve other subjects already saved
  if (existing && req.user.role === 'faculty') {
    const map = new Map(existing.marks.map((m) => [m.subjectCode.toUpperCase(), m.toObject()]));
    marks.forEach((m) => map.set(String(m.subjectCode).toUpperCase(), m));
    mergedMarks = Array.from(map.values());
  }

  // Enrich with exam maxTotal / credits / passMarks
  const examSubMap = new Map((exam.subjects || []).map((s) => [s.code.toUpperCase(), s]));
  const enrichedMarks = mergedMarks.map((m) => {
    const es = examSubMap.get(String(m.subjectCode || '').toUpperCase());
    const maxTotal = es ? Number(es.maxInternal || 0) + Number(es.maxExternal || 0) + Number(es.maxPractical || 0) : Number(m.maxTotal || 100);
    return {
      ...m,
      subjectName: m.subjectName || es?.name || m.subjectCode,
      maxTotal: maxTotal || 100,
      passMarks: es?.passMarks ?? m.passMarks ?? 40,
      credits: es?.credits ?? m.credits ?? 3,
    };
  });

  const computed = computeResultSummary(enrichedMarks);

  if (existing) {
    Object.assign(existing, computed, { updatedBy: req.user._id });
    await existing.save();
  } else {
    existing = await Result.create({
      examination: exam._id,
      student: student._id,
      department: student.department,
      semester: exam.semester,
      academicYear: exam.academicYear,
      ...computed,
      isPublished: exam.isPublished,
      uploadedBy: req.user._id,
    });
  }

  await logAudit({
    req,
    action: 'MARKS_UPLOADED',
    resource: 'Result',
    resourceId: existing._id,
    details: `${exam.examCode} / ${student.rollNumber}`,
  });

  const populated = await Result.findById(existing._id)
    .populate('student', 'fullName rollNumber studentId')
    .populate('examination', 'title examCode examType isPublished');
  res.json({ success: true, data: populated, message: 'Marks saved and GPA/grades calculated.' });
});

const listResults = asyncHandler(async (req, res) => {
  const { examination, student, department, semester } = req.query;
  const filter = {};

  if (req.user.role === 'student') {
    filter.student = req.profile._id;
    filter.isPublished = true;
  } else {
    if (student) filter.student = student;
    if (department) filter.department = department;
  }
  if (examination) filter.examination = examination;
  if (semester) filter.semester = Number(semester);

  const data = await Result.find(filter)
    .populate('student', 'fullName rollNumber studentId email section year semester')
    .populate('department', 'name code')
    .populate('examination', 'title examCode examType academicYear semester isPublished publishedAt')
    .sort({ createdAt: -1 });

  res.json({ success: true, data });
});

module.exports = { listExams, createExam, updateExam, deleteExam, publishExam, uploadResultMarks, listResults };
