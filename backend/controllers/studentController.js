const Student = require('../models/Student');
const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const IDCard = require('../models/IDCard');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');
const { sendNotification } = require('../services/emailService');
const { generateOrUpdateIdCard } = require('../services/idCardService');
const { logAudit } = require('../utils/audit');

const listStudents = asyncHandler(async (req, res) => {
  const { search, department, year, semester, section, status, page = 1, limit = 100 } = req.query;
  const filter = {};

  // Faculty can ONLY see students in their assigned classes!
  if (req.user.role === 'faculty') {
    const classes = req.profile?.assignedClasses || [];
    if (classes.length === 0) {
      return res.json({ success: true, data: [], total: 0 });
    }
    filter.$or = classes.map((c) => ({
      department: c.department,
      year: c.year,
      semester: c.semester,
      ...(c.section ? { section: c.section } : {}),
    }));
  }

  if (department) filter.department = department;
  if (year) filter.year = Number(year);
  if (semester) filter.semester = Number(semester);
  if (section) filter.section = String(section).toUpperCase();
  if (status) filter.status = status;

  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    const searchCond = { $or: [{ fullName: rx }, { rollNumber: rx }, { studentId: rx }, { email: rx }] };
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, searchCond];
      delete filter.$or;
    } else {
      Object.assign(filter, searchCond);
    }
  }

  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const [data, total] = await Promise.all([
    Student.find(filter)
      .populate('department', 'name code')
      .populate('course', 'name code duration')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Math.min(500, Number(limit))),
    Student.countDocuments(filter),
  ]);

  res.json({ success: true, data, total });
});

// Public directory (non-sensitive fields only)
const listPublicStudents = asyncHandler(async (req, res) => {
  const { search, department, year } = req.query;
  const filter = { status: 'Active' };
  if (department) filter.department = department;
  if (year) filter.year = Number(year);
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ fullName: rx }, { rollNumber: rx }];
  }
  const data = await Student.find(filter)
    .select('studentId fullName rollNumber department year semester section photo academicYear')
    .populate('department', 'name code')
    .sort({ rollNumber: 1 })
    .limit(60);
  res.json({ success: true, data });
});

const getStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('department', 'name code hod')
    .populate('course', 'name code duration semesterFee');
  if (!student) throw new AppError('Student not found', 404);

  if (req.user.role === 'student' && String(student._id) !== String(req.profile._id)) {
    throw new AppError('You can only view your own student profile.', 403);
  }
  if (req.user.role === 'faculty') {
    const allowed = (req.profile.assignedClasses || []).some(
      (c) =>
        String(c.department) === String(student.department?._id || student.department) &&
        Number(c.year) === Number(student.year) &&
        Number(c.semester) === Number(student.semester)
    );
    if (!allowed) throw new AppError('You can only view students in your assigned classes.', 403);
  }

  const idCard = await IDCard.findOne({ student: student._id });
  res.json({ success: true, data: student, idCard });
});

const createStudent = asyncHandler(async (req, res) => {
  const {
    studentId,
    fullName,
    rollNumber,
    email,
    mobile,
    gender,
    dob,
    department,
    course,
    year,
    semester,
    section,
    address,
    bloodGroup,
    guardianName,
    guardianMobile,
    admissionDate,
    academicYear,
    password,
  } = req.body;

  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedRoll = String(rollNumber || '').trim().toUpperCase();
  const normalizedSid = String(studentId || '').trim().toUpperCase();

  const existingUser = await User.findOne({ $or: [{ email: normalizedEmail }, { rollNumber: normalizedRoll }] });
  if (existingUser) {
    throw new AppError('A user with this email or roll number already exists.', 409);
  }

  const photo = req.file ? `/uploads/${req.file.filename}` : req.body.photo || '';

  const student = await Student.create({
    studentId: normalizedSid,
    fullName: fullName.trim(),
    rollNumber: normalizedRoll,
    email: normalizedEmail,
    mobile,
    gender,
    dob,
    department,
    course: course || undefined,
    year: Number(year),
    semester: Number(semester),
    section: section || 'A',
    address,
    bloodGroup: bloodGroup || '',
    guardianName: guardianName || '',
    guardianMobile: guardianMobile || '',
    photo,
    admissionDate: admissionDate || new Date(),
    academicYear: academicYear || '2026-2027',
  });

  if (course) {
    await Course.updateOne({ _id: course, availableSeats: { $gt: 0 } }, { $inc: { availableSeats: -1 } });
  }

  const initialPassword = password || process.env.SEED_STUDENT_PASSWORD || 'Student@12345';
  const user = await User.create({
    email: normalizedEmail,
    rollNumber: normalizedRoll,
    fullName: student.fullName,
    password: initialPassword,
    role: 'student',
    refModel: 'Student',
    profileRef: student._id,
    mustChangePassword: !password,
  });

  student.user = user._id;
  await student.save();

  // Auto-generate ID card with secure QR token
  await generateOrUpdateIdCard(student, req.user._id);

  const notif = await sendNotification({
    recipientUser: user._id,
    recipientEmail: normalizedEmail,
    recipientRole: 'student',
    title: 'Student Registration Confirmed — Welcome to Nexora Institute',
    message: `Welcome ${student.fullName}! Your student portal is ready.\nRoll Number: ${normalizedRoll}\nStudent ID: ${normalizedSid}\nPlease log in and change your password promptly.`,
    type: 'registration',
    channel: 'both',
    link: '/student',
    ctaLabel: 'Open Student Portal',
  });

  await logAudit({ req, action: 'CREATE', resource: 'Student', resourceId: student._id, details: normalizedRoll });

  const populated = await Student.findById(student._id).populate('department', 'name code').populate('course', 'name code');
  res.status(201).json({
    success: true,
    data: populated,
    message: 'Student created, portal account activated, and ID card generated.',
    emailStatus: notif.emailStatus,
  });
});

const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) throw new AppError('Student not found', 404);

  if (req.user.role === 'student') {
    if (String(student._id) !== String(req.profile._id)) {
      throw new AppError('Forbidden', 403);
    }
    const allowedFields = ['mobile', 'address', 'bloodGroup', 'guardianName', 'guardianMobile'];
    allowedFields.forEach((f) => {
      if (req.body[f] !== undefined) student[f] = req.body[f];
    });
  } else {
    const updatable = [
      'studentId', 'fullName', 'rollNumber', 'email', 'mobile', 'gender', 'dob',
      'department', 'course', 'year', 'semester', 'section', 'address', 'bloodGroup',
      'guardianName', 'guardianMobile', 'admissionDate', 'academicYear', 'status',
    ];
    updatable.forEach((f) => {
      if (req.body[f] !== undefined && req.body[f] !== '') {
        student[f] = req.body[f];
      }
    });
  }

  if (req.file) {
    student.photo = `/uploads/${req.file.filename}`;
  }

  await student.save();

  if (student.user) {
    await User.findByIdAndUpdate(student.user, {
      fullName: student.fullName,
      email: student.email,
      rollNumber: student.rollNumber,
    });
  }

  await logAudit({ req, action: 'UPDATE', resource: 'Student', resourceId: student._id, details: student.rollNumber });

  const populated = await Student.findById(student._id).populate('department', 'name code').populate('course', 'name code');
  res.json({ success: true, data: populated, message: 'Student updated successfully.' });
});

const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) throw new AppError('Student not found', 404);

  if (student.user) await User.findByIdAndDelete(student.user);
  await IDCard.deleteOne({ student: student._id });
  await Attendance.updateMany({}, { $pull: { records: { student: student._id } } });

  await logAudit({ req, action: 'DELETE', resource: 'Student', resourceId: student._id, details: student.rollNumber });
  res.json({ success: true, message: 'Student record deleted successfully.' });
});

module.exports = { listStudents, listPublicStudents, getStudent, createStudent, updateStudent, deleteStudent };
