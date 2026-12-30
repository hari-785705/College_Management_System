const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Course = require('../models/Course');
const Department = require('../models/Department');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const Payment = require('../models/Payment');
const Announcement = require('../models/Announcement');
const AuditLog = require('../models/AuditLog');
const ContactMessage = require('../models/ContactMessage');
const Examination = require('../models/Examination');
const Result = require('../models/Result');
const Timetable = require('../models/Timetable');
const Setting = require('../models/Setting');
const asyncHandler = require('../middleware/asyncHandler');

const getPublicStats = asyncHandler(async (req, res) => {
  const [totalStudents, totalCourses, totalFaculty, totalDepartments, settings] = await Promise.all([
    Student.countDocuments(),
    Course.countDocuments(),
    Faculty.countDocuments(),
    Department.countDocuments(),
    Setting.findOne({ singletonKey: 'GLOBAL' }).lean(),
  ]);

  res.json({
    success: true,
    data: {
      totalStudents,
      totalCourses,
      totalFaculty,
      totalDepartments,
      placementPercentage: settings?.placementPercentage ?? Number(process.env.PLACEMENT_PERCENTAGE || 94),
      collegeName: settings?.collegeName || 'Nexora Institute of Technology & Management',
      tagline: settings?.tagline || 'Shaping Future Engineers, Innovators & Global Leaders',
      establishedYear: settings?.establishedYear || 2008,
      principalName: settings?.principalName || 'Dr. Rameshwar Prasad',
      principalMessage: settings?.principalMessage || '',
      address: settings?.address || 'Knowledge Corridor, HITEC City, Hyderabad',
      email: settings?.email || 'info@nitm.edu.in',
      phone: settings?.phone || '+91 40 2345 6789',
      socialLinks: settings?.socialLinks || {},
    },
  });
});

const getAdminDashboard = asyncHandler(async (req, res) => {
  const now = new Date();
  const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const [
    totalStudents,
    totalFaculty,
    totalCourses,
    totalDepartments,
    openEnquiries,
    feeAgg,
    todaySheets,
    deptStudentAgg,
    recentAttendance,
    recentLogs,
    announcements,
    recentPayments,
  ] = await Promise.all([
    Student.countDocuments({ status: 'Active' }),
    Faculty.countDocuments({ status: 'Active' }),
    Course.countDocuments(),
    Department.countDocuments(),
    ContactMessage.countDocuments({ status: 'New' }),
    Fee.aggregate([
      {
        $group: {
          _id: null,
          totalFee: { $sum: '$totalAmount' },
          totalCollected: { $sum: '$paidAmount' },
          totalPending: { $sum: '$pendingAmount' },
        },
      },
    ]),
    Attendance.find({ date: todayStart }).select('records').lean(),
    Student.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: '$dept' },
      { $project: { name: '$dept.code', fullName: '$dept.name', students: '$count' } },
      { $sort: { students: -1 } },
    ]),
    Attendance.aggregate([
      { $sort: { date: -1 } },
      { $limit: 40 },
      { $unwind: '$records' },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $in: ['$records.status', ['Present', 'Late']] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: '$_id',
          present: 1,
          absent: { $subtract: ['$total', '$present'] },
          percentage: { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1] },
        },
      },
    ]),
    AuditLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    Announcement.find({ isPublished: true }).sort({ isPinned: -1, createdAt: -1 }).limit(5).lean(),
    Payment.find({ status: 'Paid' })
      .populate('student', 'fullName rollNumber')
      .sort({ paidAt: -1 })
      .limit(5)
      .lean(),
  ]);

  let todayPresent = 0;
  let todayTotal = 0;
  todaySheets.forEach((sh) => {
    sh.records.forEach((r) => {
      todayTotal += 1;
      if (r.status === 'Present' || r.status === 'Late') todayPresent += 1;
    });
  });

  // Fallback latest sheet average if none marked today
  let attendanceRateToday = todayTotal > 0 ? Number(((todayPresent / todayTotal) * 100).toFixed(1)) : 0;
  if (todayTotal === 0 && recentAttendance.length > 0) {
    attendanceRateToday = recentAttendance[recentAttendance.length - 1].percentage || 0;
  }

  const fees = feeAgg[0] || { totalFee: 0, totalCollected: 0, totalPending: 0 };

  res.json({
    success: true,
    stats: {
      totalStudents,
      totalFaculty,
      totalCourses,
      totalDepartments,
      openEnquiries,
      todayAttendancePercent: attendanceRateToday,
      todayMarkedCount: todayTotal,
      totalFeeAssigned: fees.totalFee,
      totalFeeCollection: fees.totalCollected,
      pendingFees: fees.totalPending,
    },
    charts: {
      studentsByDepartment: deptStudentAgg,
      attendanceTrend: recentAttendance.slice(-7),
      feeBreakdown: [
        { name: 'Collected', value: fees.totalCollected },
        { name: 'Pending', value: fees.totalPending },
      ],
    },
    recentActivities: recentLogs,
    announcements,
    recentPayments,
  });
});

const getFacultyDashboard = asyncHandler(async (req, res) => {
  const faculty = req.profile;
  const assignedClasses = faculty.assignedClasses || [];
  const studentFilter =
    assignedClasses.length > 0
      ? {
          $or: assignedClasses.map((c) => ({
            department: c.department?._id || c.department,
            year: c.year,
            semester: c.semester,
          })),
        }
      : { _id: null };

  const [studentCount, todaySlots, attendanceCount, announcements, exams] = await Promise.all([
    Student.countDocuments(studentFilter),
    Timetable.find({ faculty: faculty._id }).sort({ startTime: 1 }).populate('department', 'name code').lean(),
    Attendance.countDocuments({ faculty: faculty._id }),
    Announcement.find({ isPublished: true, targetAudience: { $in: ['All', 'Faculty'] } })
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(5)
      .lean(),
    Examination.find({
      department: faculty.department?._id || faculty.department,
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  res.json({
    success: true,
    stats: {
      assignedClassesCount: assignedClasses.length,
      assignedSubjectsCount: (faculty.assignedSubjects || []).length,
      totalStudentsUnderGuidance: studentCount,
      classesMarked: attendanceCount,
    },
    faculty,
    timetable: todaySlots,
    announcements,
    exams,
  });
});

const getStudentDashboard = asyncHandler(async (req, res) => {
  const student = req.profile;
  const [sheets, fees, results, slots, announcements] = await Promise.all([
    Attendance.find({ 'records.student': student._id }).select('subjectCode subjectName date records').lean(),
    Fee.find({ student: student._id }).lean(),
    Result.find({ student: student._id, isPublished: true })
      .populate('examination', 'title examCode examType')
      .sort({ semester: -1 })
      .lean(),
    Timetable.find({
      department: student.department?._id || student.department,
      year: student.year,
      semester: student.semester,
      section: student.section || 'A',
    })
      .populate('faculty', 'fullName')
      .sort({ startTime: 1 })
      .lean(),
    Announcement.find({ isPublished: true, targetAudience: { $in: ['All', 'Student'] } })
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  let totalClasses = 0;
  let presentClasses = 0;
  const bySubject = {};
  sheets.forEach((sh) => {
    const rec = sh.records.find((r) => String(r.student) === String(student._id));
    if (!rec) return;
    totalClasses += 1;
    const ok = rec.status === 'Present' || rec.status === 'Late';
    if (ok) presentClasses += 1;
    if (!bySubject[sh.subjectCode]) {
      bySubject[sh.subjectCode] = { subjectCode: sh.subjectCode, subjectName: sh.subjectName, total: 0, present: 0 };
    }
    bySubject[sh.subjectCode].total += 1;
    if (ok) bySubject[sh.subjectCode].present += 1;
  });

  const attendancePct = totalClasses > 0 ? Number(((presentClasses / totalClasses) * 100).toFixed(1)) : 0;
  const pendingFee = fees.reduce((sum, f) => sum + Number(f.pendingAmount || 0), 0);
  const paidFee = fees.reduce((sum, f) => sum + Number(f.paidAmount || 0), 0);
  const avgSgpa = results.length
    ? Number((results.reduce((s, r) => s + Number(r.sgpa || 0), 0) / results.length).toFixed(2))
    : 0;

  res.json({
    success: true,
    stats: {
      attendancePercentage: attendancePct,
      totalClasses,
      presentClasses,
      shortage: totalClasses > 0 && attendancePct < 75,
      pendingFee,
      paidFee,
      latestSgpa: results[0]?.sgpa || avgSgpa,
      avgSgpa,
      publishedResultsCount: results.length,
    },
    subjectAttendance: Object.values(bySubject).map((s) => ({
      ...s,
      percentage: s.total > 0 ? Number(((s.present / s.total) * 100).toFixed(1)) : 0,
    })),
    timetable: slots,
    announcements,
    results,
  });
});

module.exports = { getPublicStats, getAdminDashboard, getFacultyDashboard, getStudentDashboard };
