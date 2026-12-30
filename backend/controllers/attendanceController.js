const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Department = require('../models/Department');
const Setting = require('../models/Setting');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { facultyOwnsClass } = require('../middleware/auth');
const { sendNotification } = require('../services/emailService');
const { streamAttendanceReportPdf } = require('../services/pdfReportService');
const { logAudit } = require('../utils/audit');

const normalizeDate = (dateStr) => {
  const d = dateStr ? new Date(dateStr) : new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

const getRoster = asyncHandler(async (req, res) => {
  const { department, year, semester, section = 'A', subjectCode, date } = req.query;
  if (!department || !year || !semester) {
    throw new AppError('Department, year, and semester are required.', 400);
  }

  if (req.user.role === 'faculty') {
    const ok = facultyOwnsClass(req.profile, { department, year, semester, section, subjectCode });
    if (!ok) {
      throw new AppError('You can only access attendance for your assigned classes and subjects.', 403);
    }
  }

  const students = await Student.find({
    department,
    year: Number(year),
    semester: Number(semester),
    section: String(section).toUpperCase(),
    status: 'Active',
  })
    .select('studentId fullName rollNumber email photo section')
    .sort({ rollNumber: 1 });

  let existingSheet = null;
  if (subjectCode && date) {
    existingSheet = await Attendance.findOne({
      department,
      year: Number(year),
      semester: Number(semester),
      section: String(section).toUpperCase(),
      subjectCode: String(subjectCode).toUpperCase(),
      date: normalizeDate(date),
    });
  }

  res.json({ success: true, students, existingSheet });
});

const markAttendance = asyncHandler(async (req, res) => {
  const { department, year, semester, section = 'A', subjectCode, subjectName, date, records } = req.body;
  if (!department || !year || !semester || !subjectCode || !date || !Array.isArray(records) || records.length === 0) {
    throw new AppError('Department, year, semester, subjectCode, date, and records are required.', 400);
  }

  const sec = String(section).toUpperCase();
  const sCode = String(subjectCode).toUpperCase();
  const normalizedDate = normalizeDate(date);

  if (req.user.role === 'faculty') {
    const ok = facultyOwnsClass(req.profile, { department, year, semester, section: sec, subjectCode: sCode });
    if (!ok) {
      throw new AppError('Access denied: this class/subject is not assigned to you.', 403);
    }
  }

  const existing = await Attendance.findOne({
    department,
    year: Number(year),
    semester: Number(semester),
    section: sec,
    subjectCode: sCode,
    date: normalizedDate,
  });

  if (existing && existing.locked && req.user.role !== 'admin') {
    throw new AppError('This attendance record is locked. Contact an administrator to modify it.', 403);
  }

  let sheet;
  if (existing) {
    existing.records = records.map((r) => ({
      student: r.student,
      status: r.status || 'Present',
      remarks: r.remarks || '',
    }));
    existing.subjectName = subjectName || existing.subjectName || sCode;
    existing.updatedBy = req.user._id;
    await existing.save();
    sheet = existing;
  } else {
    sheet = await Attendance.create({
      department,
      year: Number(year),
      semester: Number(semester),
      section: sec,
      subjectCode: sCode,
      subjectName: subjectName || sCode,
      faculty: req.user.role === 'faculty' ? req.profile._id : req.body.faculty || undefined,
      date: normalizedDate,
      records: records.map((r) => ({
        student: r.student,
        status: r.status || 'Present',
        remarks: r.remarks || '',
      })),
      markedBy: req.user._id,
    });
  }

  // Trigger shortage alerts for absent students who fall below threshold (default 75%)
  const settings = (await Setting.findOne({ singletonKey: 'GLOBAL' })) || {};
  const threshold = Number(settings.attendanceThreshold || 75);
  const absentIds = records.filter((r) => r.status === 'Absent').map((r) => r.student);
  let alertsTriggered = 0;

  if (absentIds.length > 0) {
    for (const sid of absentIds.slice(0, 15)) {
      const sheets = await Attendance.find({ 'records.student': sid, subjectCode: sCode }).select('records');
      let total = 0;
      let present = 0;
      sheets.forEach((sh) => {
        const rec = sh.records.find((r) => String(r.student) === String(sid));
        if (rec) {
          total += 1;
          if (rec.status === 'Present' || rec.status === 'Late') present += 1;
        }
      });
      if (total >= 3 && (present / total) * 100 < threshold) {
        const st = await Student.findById(sid);
        if (st) {
          const pct = ((present / total) * 100).toFixed(1);
          await sendNotification({
            recipientUser: st.user,
            recipientEmail: st.email,
            recipientRole: 'student',
            title: `Attendance Shortage Alert — ${sCode}`,
            message: `Dear ${st.fullName}, your attendance in ${subjectName || sCode} is ${pct}% (${present}/${total}), which is below the required ${threshold}%.`,
            type: 'attendance_shortage',
            channel: 'both',
            link: '/student/attendance',
            metadata: { subjectCode: sCode, percentage: Number(pct) },
          });
          alertsTriggered += 1;
        }
      }
    }
  }

  await logAudit({
    req,
    action: existing ? 'ATTENDANCE_UPDATED' : 'ATTENDANCE_MARKED',
    resource: 'Attendance',
    resourceId: sheet._id,
    details: `${sCode} (${records.length} students)`,
  });

  res.status(existing ? 200 : 201).json({
    success: true,
    data: sheet,
    alertsTriggered,
    message: existing ? 'Attendance updated successfully.' : 'Attendance saved successfully.',
  });
});

const getHistory = asyncHandler(async (req, res) => {
  const { department, year, semester, section, subjectCode, startDate, endDate, limit = 60 } = req.query;
  const filter = {};
  if (req.user.role === 'faculty') {
    const classes = req.profile.assignedClasses || [];
    if (classes.length === 0) return res.json({ success: true, data: [] });
    filter.$or = classes.map((c) => ({
      department: c.department,
      year: c.year,
      semester: c.semester,
      subjectCode: c.subjectCode,
    }));
  }
  if (department) filter.department = department;
  if (year) filter.year = Number(year);
  if (semester) filter.semester = Number(semester);
  if (section) filter.section = String(section).toUpperCase();
  if (subjectCode) filter.subjectCode = String(subjectCode).toUpperCase();
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = normalizeDate(startDate);
    if (endDate) filter.date.$lte = normalizeDate(endDate);
  }

  const sheets = await Attendance.find(filter)
    .populate('department', 'name code')
    .populate('faculty', 'fullName')
    .sort({ date: -1 })
    .limit(Math.min(200, Number(limit)))
    .lean();

  const data = sheets.map((sh) => {
    const total = sh.records.length;
    const present = sh.records.filter((r) => r.status === 'Present' || r.status === 'Late').length;
    const absent = total - present;
    return {
      ...sh,
      totalStudents: total,
      presentCount: present,
      absentCount: absent,
      percentage: total > 0 ? Number(((present / total) * 100).toFixed(1)) : 0,
    };
  });

  res.json({ success: true, data });
});

async function computeAttendanceReportData({ department, year, semester, subjectCode, startDate, endDate, studentId }) {
  const filter = {};
  if (department) filter.department = department;
  if (year) filter.year = Number(year);
  if (semester) filter.semester = Number(semester);
  if (subjectCode) filter.subjectCode = String(subjectCode).toUpperCase();
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = normalizeDate(startDate);
    if (endDate) filter.date.$lte = normalizeDate(endDate);
  }

  const sheets = await Attendance.find(filter).populate('department', 'name code').lean();
  const byStudent = new Map();

  sheets.forEach((sh) => {
    sh.records.forEach((rec) => {
      const sid = String(rec.student);
      if (studentId && sid !== String(studentId)) return;
      if (!byStudent.has(sid)) {
        byStudent.set(sid, { studentId: sid, totalClasses: 0, present: 0, absent: 0, subjects: {} });
      }
      const entry = byStudent.get(sid);
      entry.totalClasses += 1;
      const isPresent = rec.status === 'Present' || rec.status === 'Late';
      if (isPresent) entry.present += 1;
      else entry.absent += 1;

      const sKey = sh.subjectCode;
      if (!entry.subjects[sKey]) {
        entry.subjects[sKey] = { subjectCode: sKey, subjectName: sh.subjectName, total: 0, present: 0 };
      }
      entry.subjects[sKey].total += 1;
      if (isPresent) entry.subjects[sKey].present += 1;
    });
  });

  const ids = Array.from(byStudent.keys());
  const students = await Student.find({ _id: { $in: ids } })
    .select('studentId fullName rollNumber year semester department section')
    .populate('department', 'name code')
    .lean();
  const stMap = new Map(students.map((s) => [String(s._id), s]));

  const rows = [];
  byStudent.forEach((entry, sid) => {
    const st = stMap.get(sid);
    if (!st) return;
    const pct = entry.totalClasses > 0 ? Number(((entry.present / entry.totalClasses) * 100).toFixed(1)) : 0;
    rows.push({
      _id: sid,
      studentId: st.studentId,
      rollNumber: st.rollNumber,
      fullName: st.fullName,
      department: st.department?.name || '-',
      departmentCode: st.department?.code || '-',
      year: st.year,
      semester: st.semester,
      section: st.section,
      totalClasses: entry.totalClasses,
      present: entry.present,
      absent: entry.absent,
      percentage: pct,
      shortage: pct < 75,
      subjects: Object.values(entry.subjects).map((sb) => ({
        ...sb,
        percentage: sb.total > 0 ? Number(((sb.present / sb.total) * 100).toFixed(1)) : 0,
      })),
    });
  });

  rows.sort((a, b) => a.rollNumber.localeCompare(b.rollNumber));

  const avgPercentage = rows.length
    ? Number((rows.reduce((sum, r) => sum + r.percentage, 0) / rows.length).toFixed(1))
    : 0;
  const shortageCount = rows.filter((r) => r.shortage).length;

  return {
    rows,
    summary: {
      totalStudents: rows.length,
      totalClasses: sheets.length,
      avgPercentage,
      shortageCount,
    },
  };
}

const getReport = asyncHandler(async (req, res) => {
  const { department, year, semester, subjectCode, startDate, endDate, studentId } = req.query;
  const report = await computeAttendanceReportData({ department, year, semester, subjectCode, startDate, endDate, studentId });
  res.json({ success: true, ...report });
});

const getMyAttendance = asyncHandler(async (req, res) => {
  const studentId = req.profile._id;
  const report = await computeAttendanceReportData({ studentId });
  const mine = report.rows[0] || {
    totalClasses: 0,
    present: 0,
    absent: 0,
    percentage: 0,
    shortage: false,
    subjects: [],
  };

  const recentSheets = await Attendance.find({ 'records.student': studentId })
    .sort({ date: -1 })
    .limit(20)
    .lean();

  const recentRecords = recentSheets.map((sh) => {
    const rec = sh.records.find((r) => String(r.student) === String(studentId));
    return {
      date: sh.date,
      subjectCode: sh.subjectCode,
      subjectName: sh.subjectName,
      status: rec?.status || 'Absent',
      remarks: rec?.remarks || '',
    };
  });

  res.json({ success: true, summary: mine, recentRecords });
});

const downloadAttendancePdf = asyncHandler(async (req, res) => {
  const { department, year, semester, subjectCode, startDate, endDate, period = 'Custom' } = req.query;
  const report = await computeAttendanceReportData({ department, year, semester, subjectCode, startDate, endDate });
  const deptDoc = department ? await Department.findById(department).select('name code') : null;
  const settings = (await Setting.findOne({ singletonKey: 'GLOBAL' })) || {};

  const subtitleParts = [
    `Report Type: ${period}`,
    deptDoc ? `Department: ${deptDoc.name}` : 'All Departments',
    semester ? `Sem: ${semester}` : null,
    subjectCode ? `Subject: ${subjectCode}` : null,
    startDate && endDate ? `Range: ${startDate} to ${endDate}` : null,
  ].filter(Boolean);

  streamAttendanceReportPdf(res, {
    title: 'Student Attendance Analytics Report',
    subtitle: subtitleParts.join('  |  '),
    rows: report.rows,
    summary: report.summary,
    collegeName: settings.collegeName || 'Nexora Institute of Technology & Management',
  });
});

// Public aggregate attendance stats (no PII)
const getPublicStats = asyncHandler(async (req, res) => {
  const totalSheets = await Attendance.countDocuments();
  const agg = await Attendance.aggregate([
    { $unwind: '$records' },
    {
      $group: {
        _id: '$department',
        total: { $sum: 1 },
        present: {
          $sum: { $cond: [{ $in: ['$records.status', ['Present', 'Late']] }, 1, 0] },
        },
      },
    },
    {
      $lookup: {
        from: 'departments',
        localField: '_id',
        foreignField: '_id',
        as: 'dept',
      },
    },
    { $unwind: '$dept' },
    {
      $project: {
        department: '$dept.code',
        departmentName: '$dept.name',
        total: 1,
        present: 1,
        percentage: {
          $cond: [{ $gt: ['$total', 0] }, { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1] }, 0],
        },
      },
    },
    { $sort: { percentage: -1 } },
  ]);

  const totalEntries = agg.reduce((s, d) => s + d.total, 0);
  const totalPresent = agg.reduce((s, d) => s + d.present, 0);

  res.json({
    success: true,
    totalSheets,
    overallPercentage: totalEntries > 0 ? Number(((totalPresent / totalEntries) * 100).toFixed(1)) : 0,
    byDepartment: agg,
  });
});

module.exports = {
  getRoster,
  markAttendance,
  getHistory,
  getReport,
  getMyAttendance,
  downloadAttendancePdf,
  getPublicStats,
};
