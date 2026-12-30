const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const InviteToken = require('../models/InviteToken');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { sendNotification, isSmtpConfigured } = require('../services/emailService');
const { logAudit } = require('../utils/audit');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

const buildAuthResponse = (user, profile, token) => ({
  success: true,
  token,
  user: {
    id: user._id,
    email: user.email,
    username: user.username,
    rollNumber: user.rollNumber,
    fullName: user.fullName,
    role: user.role,
    lastLogin: user.lastLogin,
    profileId: profile?._id,
    profile,
  },
});

const getSetupStatus = asyncHandler(async (req, res) => {
  const adminCount = await Admin.countDocuments();
  res.json({
    success: true,
    needsFirstAdmin: adminCount === 0,
    adminCount,
    registrationMode: adminCount === 0 ? 'first_admin_setup' : 'invite_only',
    smtpConfigured: isSmtpConfigured(),
  });
});

// Secure Admin Registration:
// 1. If NO admin exists in DB -> allows creating the first Super Admin.
// 2. Otherwise -> REQUIRES a valid, unused, non-expired InviteToken created by an existing Admin.
const registerAdmin = asyncHandler(async (req, res) => {
  const { fullName, email, mobile, username, password, inviteToken } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedUsername = String(username || '').trim().toLowerCase();

  if (!fullName || !normalizedEmail || !mobile || !normalizedUsername || !password) {
    throw new AppError('All fields (name, email, mobile, username, password) are required.', 400);
  }
  if (String(password).length < 8) {
    throw new AppError('Password must be at least 8 characters long.', 400);
  }

  const existingAdminCount = await Admin.countDocuments();
  let inviteDoc = null;
  let isSuperAdmin = false;

  if (existingAdminCount === 0) {
    if (process.env.ADMIN_SETUP_KEY && req.body.setupKey !== process.env.ADMIN_SETUP_KEY) {
      throw new AppError('Invalid first-admin setup key.', 403);
    }
    isSuperAdmin = true;
  } else {
    if (!inviteToken) {
      throw new AppError(
        'Public admin registration is disabled. A valid invitation token issued by an existing administrator is required.',
        403
      );
    }
    const tokenHash = crypto.createHash('sha256').update(String(inviteToken)).digest('hex');
    inviteDoc = await InviteToken.findOne({
      tokenHash,
      usedAt: { $exists: false },
      expiresAt: { $gt: new Date() },
    });
    if (!inviteDoc) {
      throw new AppError('Invalid, expired, or already used admin invitation token.', 403);
    }
    if (inviteDoc.email && inviteDoc.email !== normalizedEmail) {
      throw new AppError('This invitation token is restricted to a different email address.', 403);
    }
  }

  const duplicate = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });
  if (duplicate) {
    throw new AppError('An account with this email or username already exists.', 409);
  }

  const adminProfile = await Admin.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    mobile: String(mobile).trim(),
    username: normalizedUsername,
    designation: isSuperAdmin ? 'Super Administrator' : 'ERP Administrator',
    isSuperAdmin,
    permissions: ['all'],
  });

  const user = await User.create({
    email: normalizedEmail,
    username: normalizedUsername,
    fullName: fullName.trim(),
    password,
    role: 'admin',
    refModel: 'Admin',
    profileRef: adminProfile._id,
    lastLogin: new Date(),
  });

  adminProfile.user = user._id;
  await adminProfile.save();

  if (inviteDoc) {
    inviteDoc.usedAt = new Date();
    inviteDoc.usedBy = user._id;
    await inviteDoc.save();
  }

  await logAudit({
    req: { ...req, user },
    action: isSuperAdmin ? 'FIRST_ADMIN_SETUP' : 'ADMIN_INVITED_REGISTER',
    resource: 'Admin',
    resourceId: adminProfile._id,
    details: `Registered admin ${normalizedEmail}`,
  });

  const emailLog = await sendNotification({
    recipientUser: user._id,
    recipientEmail: normalizedEmail,
    recipientRole: 'admin',
    title: 'Welcome to Nexora Institute ERP',
    message: `Hello ${fullName}, your administrator account (${normalizedEmail}) has been created.`,
    type: 'welcome',
    channel: 'both',
    link: '/admin',
    ctaLabel: 'Open Admin Dashboard',
  });

  const token = signToken(user);
  res.status(201).json({
    ...buildAuthResponse(user, adminProfile, token),
    message: isSuperAdmin
      ? 'Super Admin account initialized successfully.'
      : 'Administrator account registered via invitation.',
    emailStatus: emailLog.emailStatus,
  });
});

// Unified or Role-specific login
const login = asyncHandler(async (req, res) => {
  const { identifier, email, rollNumber, username, password, role } = req.body;
  const loginKey = String(identifier || email || rollNumber || username || '').trim();

  if (!loginKey || !password) {
    throw new AppError('Please enter your login identifier and password.', 400);
  }

  const orQuery = [
    { email: loginKey.toLowerCase() },
    { username: loginKey.toLowerCase() },
    { rollNumber: loginKey.toUpperCase() },
  ];

  const filter = { $or: orQuery };
  if (role && ['admin', 'faculty', 'student'].includes(role)) {
    filter.role = role;
  }

  const user = await User.findOne(filter).select('+password');
  if (!user) {
    throw new AppError('Invalid credentials. Please check your login details.', 401);
  }
  if (!user.isActive) {
    throw new AppError('This account has been deactivated. Contact the administrator.', 403);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    await logAudit({
      req,
      action: 'LOGIN_FAILED',
      resource: 'User',
      resourceId: user._id,
      details: `Failed login attempt for ${loginKey}`,
      status: 'Failed',
    });
    throw new AppError('Invalid credentials. Please check your password.', 401);
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  let profile = null;
  if (user.role === 'admin') profile = await Admin.findById(user.profileRef);
  if (user.role === 'faculty') profile = await Faculty.findById(user.profileRef).populate('department', 'name code');
  if (user.role === 'student') profile = await Student.findById(user.profileRef).populate('department', 'name code').populate('course', 'name code duration semesterFee');

  await logAudit({
    req: { ...req, user },
    action: 'LOGIN_SUCCESS',
    resource: 'Auth',
    resourceId: user._id,
    details: `${user.role} logged in`,
  });

  const token = signToken(user);
  res.cookie('erp_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000,
  });

  res.json(buildAuthResponse(user, profile, token));
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('erp_token');
  await logAudit({ req, action: 'LOGOUT', resource: 'Auth', resourceId: req.user?._id });
  res.json({ success: true, message: 'Logged out successfully.' });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      email: req.user.email,
      username: req.user.username,
      rollNumber: req.user.rollNumber,
      fullName: req.user.fullName,
      role: req.user.role,
      lastLogin: req.user.lastLogin,
      profileId: req.profile?._id,
      profile: req.profile,
    },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    throw new AppError('Provide current password and a new password (minimum 8 characters).', 400);
  }
  const user = await User.findById(req.user._id).select('+password');
  const match = await user.comparePassword(currentPassword);
  if (!match) {
    throw new AppError('Current password is incorrect.', 401);
  }
  user.password = newPassword;
  user.mustChangePassword = false;
  await user.save();

  await logAudit({ req, action: 'PASSWORD_CHANGED', resource: 'User', resourceId: user._id });
  res.json({ success: true, message: 'Password updated successfully.' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!email) throw new AppError('Please provide your registered email address.', 400);

  const user = await User.findOne({ email });
  if (!user) {
    return res.json({
      success: true,
      message: 'If an account with that email exists, a reset request has been processed.',
      emailStatus: 'not_applicable',
    });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${rawToken}`;
  const notification = await sendNotification({
    recipientUser: user._id,
    recipientEmail: user.email,
    recipientRole: user.role,
    title: 'Password Reset Request',
    message: `A password reset was requested for your Nexora ERP account. This link expires in 30 minutes: ${resetUrl}`,
    type: 'password_reset',
    channel: 'both',
    ctaLabel: 'Reset Password',
    ctaUrl: resetUrl,
  });

  res.json({
    success: true,
    emailStatus: notification.emailStatus,
    message:
      notification.emailStatus === 'sent'
        ? 'Password reset instructions were sent to your email.'
        : 'Password reset token generated, but live SMTP is not configured on the server.',
    ...(process.env.NODE_ENV !== 'production' && notification.emailStatus !== 'sent'
      ? { devResetUrl: resetUrl }
      : {}),
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password || String(password).length < 8) {
    throw new AppError('Valid reset token and new password (min 8 chars) are required.', 400);
  }
  const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordTokenHash +resetPasswordExpires');

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', 400);
  }

  user.password = password;
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  await logAudit({ req: { ...req, user }, action: 'PASSWORD_RESET', resource: 'User', resourceId: user._id });
  res.json({ success: true, message: 'Password reset successful. You can now log in with your new password.' });
});

// Admin-only: Create an invite token for a new administrator
const createAdminInvite = asyncHandler(async (req, res) => {
  const { email, note = '', expiresInHours = 48 } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new AppError('Please provide a valid email address for the invited administrator.', 400);
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + Math.min(168, Number(expiresInHours || 48)) * 3600000);

  const invite = await InviteToken.create({
    email: normalizedEmail,
    tokenHash,
    invitedBy: req.user._id,
    expiresAt,
    note,
  });

  const inviteUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/admin-register?token=${rawToken}&email=${encodeURIComponent(normalizedEmail)}`;

  const notif = await sendNotification({
    recipientEmail: normalizedEmail,
    recipientRole: 'admin',
    title: 'Invitation to Join Nexora ERP as Administrator',
    message: `You have been invited by ${req.user.fullName} to register an administrator account. Invite expires ${expiresAt.toLocaleString('en-IN')}.`,
    type: 'registration',
    channel: 'email',
    ctaLabel: 'Accept Admin Invitation',
    ctaUrl: inviteUrl,
  });

  await logAudit({
    req,
    action: 'ADMIN_INVITE_CREATED',
    resource: 'InviteToken',
    resourceId: invite._id,
    details: `Invited ${normalizedEmail}`,
  });

  res.status(201).json({
    success: true,
    invite: {
      id: invite._id,
      email: invite.email,
      expiresAt: invite.expiresAt,
      note: invite.note,
    },
    inviteToken: rawToken,
    inviteUrl,
    emailStatus: notif.emailStatus,
  });
});

const listAdminInvites = asyncHandler(async (req, res) => {
  const invites = await InviteToken.find()
    .populate('invitedBy', 'fullName email')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ success: true, data: invites });
});

module.exports = {
  getSetupStatus,
  registerAdmin,
  login,
  logout,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
  createAdminInvite,
  listAdminInvites,
};
