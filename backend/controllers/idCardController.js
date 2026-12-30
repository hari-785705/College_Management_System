const IDCard = require('../models/IDCard');
const Student = require('../models/Student');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { generateOrUpdateIdCard } = require('../services/idCardService');
const { logAudit } = require('../utils/audit');

const listIdCards = asyncHandler(async (req, res) => {
  const { department } = req.query;
  let studentFilter = {};
  if (department) studentFilter.department = department;
  const students = await Student.find(studentFilter).select('_id');
  const ids = students.map((s) => s._id);

  const data = await IDCard.find({ student: { $in: ids } })
    .populate({
      path: 'student',
      select: 'studentId fullName rollNumber year semester section bloodGroup photo academicYear department status',
      populate: { path: 'department', select: 'name code' },
    })
    .sort({ issuedAt: -1 });

  res.json({ success: true, data });
});

const getMyIdCard = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.profile._id).populate('department', 'name code');
  let card = await IDCard.findOne({ student: student._id });
  if (!card) {
    card = await generateOrUpdateIdCard(student, req.user._id);
  }
  res.json({ success: true, data: card, student });
});

const generateSingle = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.studentId).populate('department', 'name code');
  if (!student) throw new AppError('Student not found', 404);
  const card = await generateOrUpdateIdCard(student, req.user._id);
  await logAudit({ req, action: 'IDCARD_GENERATED', resource: 'IDCard', resourceId: card._id, details: student.rollNumber });
  const populated = await IDCard.findById(card._id).populate({
    path: 'student',
    select: 'studentId fullName rollNumber year semester section bloodGroup photo academicYear department status',
    populate: { path: 'department', select: 'name code' },
  });
  res.status(201).json({ success: true, data: populated, message: 'ID card generated with secure QR code.' });
});

const generateBulk = asyncHandler(async (req, res) => {
  const { department, year, semester } = req.body;
  const filter = { status: 'Active' };
  if (department) filter.department = department;
  if (year) filter.year = Number(year);
  if (semester) filter.semester = Number(semester);

  const students = await Student.find(filter);
  if (students.length === 0) throw new AppError('No active students matched your criteria.', 404);

  let generated = 0;
  for (const st of students) {
    await generateOrUpdateIdCard(st, req.user._id);
    generated += 1;
  }

  await logAudit({ req, action: 'IDCARD_BULK_GENERATED', resource: 'IDCard', details: `${generated} cards` });
  res.json({ success: true, count: generated, message: `Generated/refreshed ${generated} student ID card(s).` });
});

// Public verification endpoint via QR token (reveals ONLY non-confidential verification info)
const verifyIdCard = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const card = await IDCard.findOne({ verificationToken: token }).populate({
    path: 'student',
    select: 'fullName rollNumber studentId year semester department academicYear photo status',
    populate: { path: 'department', select: 'name code' },
  });

  if (!card || !card.student) {
    return res.status(404).json({
      success: false,
      verified: false,
      message: 'ID Card verification token not found or invalid.',
    });
  }

  const expired = new Date(card.validUntil) < new Date();
  res.json({
    success: true,
    verified: card.isActive && !expired && card.student.status === 'Active',
    expired,
    cardNumber: card.cardNumber,
    academicYear: card.academicYear,
    validFrom: card.validFrom,
    validUntil: card.validUntil,
    isActive: card.isActive,
    student: {
      fullName: card.student.fullName,
      rollNumber: card.student.rollNumber,
      studentId: card.student.studentId,
      department: card.student.department?.name,
      departmentCode: card.student.department?.code,
      year: card.student.year,
      semester: card.student.semester,
      status: card.student.status,
      photo: card.student.photo,
    },
  });
});

module.exports = { listIdCards, getMyIdCard, generateSingle, generateBulk, verifyIdCard };
