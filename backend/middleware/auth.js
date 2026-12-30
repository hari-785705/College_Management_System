const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const AppError = require('../utils/AppError');
const asyncHandler = require('./asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  let token = null;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.erp_token) {
    token = req.cookies.erp_token;
  }

  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new AppError('Invalid or expired session token. Please log in again.', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw new AppError('User account not found or deactivated.', 401);
  }

  let profile = null;
  if (user.role === 'admin') {
    profile = await Admin.findById(user.profileRef);
  } else if (user.role === 'faculty') {
    profile = await Faculty.findById(user.profileRef).populate('department', 'name code');
  } else if (user.role === 'student') {
    profile = await Student.findById(user.profileRef).populate('department', 'name code').populate('course', 'name code duration semesterFee');
  }

  if (!profile) {
    throw new AppError('Associated role profile was removed.', 401);
  }

  req.user = user;
  req.profile = profile;
  next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('Access denied: insufficient role permissions.', 403));
  }
  return next();
};

const facultyOwnsClass = (facultyProfile, { department, year, semester, section, subjectCode }) => {
  if (!facultyProfile || !Array.isArray(facultyProfile.assignedClasses)) return false;
  return facultyProfile.assignedClasses.some((cls) => {
    const deptMatch = String(cls.department) === String(department);
    const yearMatch = year === undefined || Number(cls.year) === Number(year);
    const semMatch = semester === undefined || Number(cls.semester) === Number(semester);
    const secMatch = !section || !cls.section || cls.section.toUpperCase() === String(section).toUpperCase();
    const subMatch = !subjectCode || cls.subjectCode.toUpperCase() === String(subjectCode).toUpperCase();
    return deptMatch && yearMatch && semMatch && secMatch && subMatch;
  });
};

module.exports = { protect, authorize, facultyOwnsClass };
