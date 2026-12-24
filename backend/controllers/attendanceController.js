const Attendance = require('../models/Attendance');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');

const toDay = (value) => {
  const d = new Date(`${String(value).slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new AppError('Invalid date. Use YYYY-MM-DD.', 400);
  return d;
};

const buildFilter = (q) => {
  const f = {};
  if (q.department) f.department = String(q.department);
  if (q.year) f.year = Number(q.year);
  if (q.semester) f.semester = Number(q.semester);
  if (typeof q.subject === 'string' && q.subject.trim()) f.subjectKey = new RegExp(`^${escapeRegex(q.subject.trim())}$`, 'i');
  if (q.from || q.to) {
    f.date = {};
    if (q.from) f.date.$gte = toDay(q.from);
    if (q.to) f.date.$lte = toDay(q.to);
  }
  return f;
};

const percent = (present, total) => (total ? Math.round((present / total) * 1000) / 10 : 0);

// Create or overwrite the sheet for class + subject + date
exports.saveAttendance = asyncHandler(async (req, res) => {
  const { department, year, semester, subject, date, records } = req.body;
  const subj = subject.trim();
  const doc = await Attendance.findOneAndUpdate(
    { department, year, semester, subjectKey: subj.toLowerCase(), date: toDay(date) },
    { $set: { subject: subj, records, markedBy: req.admin._id } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  );
  res.status(201).json({ success: true, message: 'Attendance saved successfully', data: doc });
});

// Existing sheet for a class/subject/day (used to pre-fill the marking screen)
exports.getSession = asyncHandler(async (req, res) => {
  if (!req.query.date) throw new AppError('date is required', 400);
  const filter = buildFilter({ ...req.query, subject: req.query.subject ? `${req.query.subject}` : '' });
  filter.date = toDay(req.query.date);
  const doc = await Attendance.findOne(filter);
  res.json({ success: true, data: doc });
});

exports.listAttendance = asyncHandler(async (req, res) => {
  const docs = await Attendance.find(buildFilter(req.query))
    .populate('department', 'name code')
    .populate('records.student', 'fullName rollNumber studentId')
    .sort('-date')
    .limit(200);
  res.json({ success: true, count: docs.length, data: docs });
});

exports.deleteAttendance = asyncHandler(async (req, res) => {
  const doc = await Attendance.findById(req.params.id);
  if (!doc) throw new AppError('Attendance record not found', 404);
  await doc.deleteOne();
  res.json({ success: true, message: 'Attendance record deleted' });
});

// Per-student percentages + day-wise trend
exports.report = asyncHandler(async (req, res) => {
  const sessions = await Attendance.find(buildFilter(req.query))
    .populate('records.student', 'fullName rollNumber studentId')
    .sort('date');

  const students = new Map();
  const trend = new Map();
  let presentMarks = 0;
  let absentMarks = 0;

  sessions.forEach((s) => {
    const key = s.date.toISOString().slice(0, 10);
    const day = trend.get(key) || { date: key, present: 0, absent: 0 };
    s.records.forEach((r) => {
      if (!r.student) return; // student was deleted
      const id = String(r.student._id);
      const row = students.get(id) || {
        studentId: id,
        fullName: r.student.fullName,
        rollNumber: r.student.rollNumber,
        total: 0,
        present: 0,
        absent: 0,
      };
      row.total += 1;
      if (r.status === 'Present') {
        row.present += 1;
        day.present += 1;
        presentMarks += 1;
      } else {
        row.absent += 1;
        day.absent += 1;
        absentMarks += 1;
      }
      students.set(id, row);
    });
    trend.set(key, day);
  });

  const rows = [...students.values()]
    .map((r) => ({ ...r, percentage: percent(r.present, r.total) }))
    .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber));
  const days = [...trend.values()].map((d) => ({ ...d, percentage: percent(d.present, d.present + d.absent) }));

  res.json({
    success: true,
    data: {
      summary: {
        sessions: sessions.length,
        students: rows.length,
        present: presentMarks,
        absent: absentMarks,
        percentage: percent(presentMarks, presentMarks + absentMarks),
      },
      students: rows,
      trend: days,
    },
  });
});
