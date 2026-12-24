const Student = require('../models/Student');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Department = require('../models/Department');
const Announcement = require('../models/Announcement');
const Attendance = require('../models/Attendance');
const asyncHandler = require('../middleware/asyncHandler');

const dayKey = (d) => d.toISOString().slice(0, 10);

// Public numbers for the landing page
exports.publicStats = asyncHandler(async (req, res) => {
  const [students, courses, faculty] = await Promise.all([
    Student.countDocuments(),
    Course.countDocuments(),
    Faculty.countDocuments(),
  ]);
  res.json({
    success: true,
    data: { students, courses, faculty, placement: Number(process.env.PLACEMENT_PERCENTAGE) || 90 },
  });
});

// Admin dashboard statistics
exports.stats = asyncHandler(async (req, res) => {
  const now = new Date();
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const weekStart = new Date(today);
  weekStart.setUTCDate(weekStart.getUTCDate() - 6);

  const [students, courses, faculty, departments, recentStudents, announcements, byDepartment, weekSessions] =
    await Promise.all([
      Student.countDocuments(),
      Course.countDocuments(),
      Faculty.countDocuments(),
      Department.countDocuments(),
      Student.find().sort('-createdAt').limit(6).populate('department', 'name code'),
      Announcement.find().sort('-createdAt').limit(5),
      Student.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
        { $unwind: '$dept' },
        { $project: { _id: 0, name: '$dept.code', count: 1 } },
        { $sort: { name: 1 } },
      ]),
      Attendance.find({ date: { $gte: weekStart, $lte: today } }).select('date records.status'),
    ]);

  // 7-day trend (zero-filled)
  const trendMap = {};
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(weekStart);
    d.setUTCDate(weekStart.getUTCDate() + i);
    trendMap[dayKey(d)] = { date: dayKey(d), present: 0, absent: 0 };
  }
  weekSessions.forEach((s) => {
    const row = trendMap[dayKey(s.date)];
    if (!row) return;
    s.records.forEach((r) => {
      if (r.status === 'Present') row.present += 1;
      else row.absent += 1;
    });
  });
  const trend = Object.values(trendMap).map((r) => {
    const total = r.present + r.absent;
    return { ...r, percentage: total ? Math.round((r.present / total) * 1000) / 10 : 0 };
  });

  const t = trendMap[dayKey(today)];
  const todayTotal = t.present + t.absent;

  res.json({
    success: true,
    data: {
      totals: { students, courses, faculty, departments },
      today: {
        present: t.present,
        absent: t.absent,
        total: todayTotal,
        percentage: todayTotal ? Math.round((t.present / todayTotal) * 1000) / 10 : 0,
      },
      recentStudents,
      announcements,
      byDepartment,
      trend,
    },
  });
});
