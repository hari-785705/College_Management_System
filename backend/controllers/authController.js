const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

const safeEqual = (a, b) => {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

const sendAuth = (res, status, admin, message) =>
  res.status(status).json({ success: true, message, data: { token: signToken(admin._id), admin } });

/**
 * Registration is INVITATION-ONLY. Without the secret invite code nobody can create an account,
 * so public visitors never receive administrator privileges.
 * The very first registered admin becomes the super admin.
 */
exports.register = asyncHandler(async (req, res) => {
  const { name, username, email, mobile, password, inviteCode } = req.body;
  const expected = process.env.ADMIN_INVITE_CODE;

  if (!expected) {
    throw new AppError('Admin registration is disabled. The system owner must configure ADMIN_INVITE_CODE.', 403);
  }
  if (!safeEqual(inviteCode, expected)) {
    throw new AppError('Invalid invitation code. Please contact the system administrator.', 403);
  }

  const isFirst = (await Admin.countDocuments()) === 0;
  const admin = await Admin.create({ name, username, email, mobile, password, role: isFirst ? 'superadmin' : 'admin' });
  sendAuth(res, 201, admin, isFirst ? 'Super admin account created' : 'Admin account created');
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+password');
  if (!admin || !(await admin.matchPassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  admin.lastLogin = new Date();
  await admin.save({ validateBeforeSave: false });
  sendAuth(res, 200, admin, 'Login successful');
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.admin });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.matchPassword(currentPassword))) throw new AppError('Current password is incorrect', 400);
  admin.password = newPassword;
  await admin.save();
  res.json({ success: true, message: 'Password updated successfully' });
});

exports.listAdmins = asyncHandler(async (req, res) => {
  const admins = await Admin.find().sort('createdAt');
  res.json({ success: true, count: admins.length, data: admins });
});

exports.deleteAdmin = asyncHandler(async (req, res) => {
  if (String(req.admin._id) === req.params.id) throw new AppError('You cannot delete your own account', 400);
  const admin = await Admin.findById(req.params.id);
  if (!admin) throw new AppError('Admin not found', 404);
  await admin.deleteOne();
  res.json({ success: true, message: 'Admin removed' });
});
