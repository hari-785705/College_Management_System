const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const AppError = require('../utils/AppError');
const asyncHandler = require('./asyncHandler');

const getToken = (req) => {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

// Requires a valid token
exports.protect = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (!token) throw new AppError('Not authorized. Please log in.', 401);
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const admin = await Admin.findById(decoded.id);
  if (!admin) throw new AppError('The account for this token no longer exists.', 401);
  req.admin = admin;
  next();
});

// Attaches req.admin when a valid token is sent, but never blocks the request
exports.optionalAuth = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.admin = await Admin.findById(decoded.id);
    } catch (e) {
      /* ignore invalid token on public routes */
    }
  }
  next();
});

// Role-based authorization
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.admin || !roles.includes(req.admin.role)) {
    return next(new AppError('You do not have permission to perform this action.', 403));
  }
  next();
};
