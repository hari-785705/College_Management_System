const Faculty = require('../models/Faculty');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');
const { sendNotification } = require('../services/emailService');
const { logAudit } = require('../utils/audit');

const listFaculty = asyncHandler(async (req, res) => {
  const { search, department, status } = req.query;
  const filter = {};
  if (department) filter.department = department;
  if (status) filter.status = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ fullName: rx }, { facultyId: rx }, { email: rx }, { designation: rx }];
  }

  const data = await Faculty.find(filter)
    .populate('department', 'name code')
    .populate('assignedClasses.department', 'name code')
    .sort({ fullName: 1 });
  res.json({ success: true, data });
});

const listPublicFaculty = asyncHandler(async (req, res) => {
  const { department } = req.query;
  const filter = { status: 'Active' };
  if (department) filter.department = department;
  const data = await Faculty.find(filter)
    .select('facultyId fullName department designation qualification specialization experienceYears photo assignedSubjects')
    .populate('department', 'name code')
    .sort({ fullName: 1 });
  res.json({ success: true, data });
});

const getFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findById(req.params.id)
    .populate('department', 'name code')
    .populate('assignedClasses.department', 'name code');
  if (!faculty) throw new AppError('Faculty member not found', 404);
  if (req.user.role === 'faculty' && String(faculty._id) !== String(req.profile._id)) {
    throw new AppError('Forbidden', 403);
  }
  res.json({ success: true, data: faculty });
});

const createFaculty = asyncHandler(async (req, res) => {
  const {
    facultyId, fullName, email, mobile, department, designation, qualification,
    specialization, experienceYears, assignedSubjects, assignedClasses, password,
  } = req.body;

  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedFid = String(facultyId || `FAC${Date.now().toString().slice(-5)}`).trim().toUpperCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) throw new AppError('An account with this email already exists.', 409);

  const photo = req.file ? `/uploads/${req.file.filename}` : req.body.photo || '';
  const parsedSubjects = Array.isArray(assignedSubjects)
    ? assignedSubjects
    : typeof assignedSubjects === 'string' && assignedSubjects.trim()
      ? assignedSubjects.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  let parsedClasses = [];
  if (Array.isArray(assignedClasses)) parsedClasses = assignedClasses;
  else if (typeof assignedClasses === 'string' && assignedClasses.trim()) {
    try { parsedClasses = JSON.parse(assignedClasses); } catch { parsedClasses = []; }
  }

  const faculty = await Faculty.create({
    facultyId: normalizedFid,
    fullName: fullName.trim(),
    email: normalizedEmail,
    mobile,
    department,
    designation,
    qualification,
    specialization: specialization || '',
    experienceYears: Number(experienceYears || 0),
    assignedSubjects: parsedSubjects,
    assignedClasses: parsedClasses,
    photo,
  });

  const initialPassword = password || process.env.SEED_FACULTY_PASSWORD || 'Faculty@12345';
  const user = await User.create({
    email: normalizedEmail,
    fullName: faculty.fullName,
    password: initialPassword,
    role: 'faculty',
    refModel: 'Faculty',
    profileRef: faculty._id,
    mustChangePassword: !password,
  });

  faculty.user = user._id;
  await faculty.save();

  const notif = await sendNotification({
    recipientUser: user._id,
    recipientEmail: normalizedEmail,
    recipientRole: 'faculty',
    title: 'Faculty Account Created — Nexora Institute ERP',
    message: `Welcome ${faculty.fullName}! Your faculty portal account is active.\nFaculty ID: ${normalizedFid}\nEmail: ${normalizedEmail}`,
    type: 'registration',
    channel: 'both',
    link: '/faculty',
    ctaLabel: 'Open Faculty Portal',
  });

  await logAudit({ req, action: 'CREATE', resource: 'Faculty', resourceId: faculty._id, details: normalizedFid });

  const populated = await Faculty.findById(faculty._id).populate('department', 'name code');
  res.status(201).json({
    success: true,
    data: populated,
    message: 'Faculty member added and portal account activated.',
    emailStatus: notif.emailStatus,
  });
});

const updateFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findById(req.params.id);
  if (!faculty) throw new AppError('Faculty member not found', 404);

  if (req.user.role === 'faculty') {
    if (String(faculty._id) !== String(req.profile._id)) throw new AppError('Forbidden', 403);
    ['mobile', 'specialization'].forEach((f) => {
      if (req.body[f] !== undefined) faculty[f] = req.body[f];
    });
  } else {
    const fields = ['facultyId', 'fullName', 'email', 'mobile', 'department', 'designation', 'qualification', 'specialization', 'experienceYears', 'status'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined && req.body[f] !== '') faculty[f] = req.body[f];
    });
    if (req.body.assignedSubjects !== undefined) {
      faculty.assignedSubjects = Array.isArray(req.body.assignedSubjects)
        ? req.body.assignedSubjects
        : String(req.body.assignedSubjects).split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (req.body.assignedClasses !== undefined) {
      faculty.assignedClasses = Array.isArray(req.body.assignedClasses)
        ? req.body.assignedClasses
        : JSON.parse(req.body.assignedClasses || '[]');
    }
  }

  if (req.file) faculty.photo = `/uploads/${req.file.filename}`;
  await faculty.save();

  if (faculty.user) {
    await User.findByIdAndUpdate(faculty.user, { fullName: faculty.fullName, email: faculty.email });
  }

  await logAudit({ req, action: 'UPDATE', resource: 'Faculty', resourceId: faculty._id, details: faculty.facultyId });
  const populated = await Faculty.findById(faculty._id)
    .populate('department', 'name code')
    .populate('assignedClasses.department', 'name code');
  res.json({ success: true, data: populated, message: 'Faculty updated successfully.' });
});

const deleteFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findByIdAndDelete(req.params.id);
  if (!faculty) throw new AppError('Faculty member not found', 404);
  if (faculty.user) await User.findByIdAndDelete(faculty.user);
  await logAudit({ req, action: 'DELETE', resource: 'Faculty', resourceId: faculty._id, details: faculty.facultyId });
  res.json({ success: true, message: 'Faculty record deleted successfully.' });
});

module.exports = { listFaculty, listPublicFaculty, getFaculty, createFaculty, updateFaculty, deleteFaculty };
