const Course = require('../models/Course');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');
const { logAudit } = require('../utils/audit');

const listCourses = asyncHandler(async (req, res) => {
  const { department, search } = req.query;
  const filter = {};
  if (department) filter.department = department;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { code: rx }, { description: rx }];
  }
  const data = await Course.find(filter).populate('department', 'name code').sort({ name: 1 });
  res.json({ success: true, data });
});

const getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('department', 'name code hod building');
  if (!course) throw new AppError('Course not found', 404);
  res.json({ success: true, data: course });
});

const createCourse = asyncHandler(async (req, res) => {
  const course = await Course.create(req.body);
  const populated = await course.populate('department', 'name code');
  await logAudit({ req, action: 'CREATE', resource: 'Course', resourceId: course._id, details: course.code });
  res.status(201).json({ success: true, data: populated, message: 'Course created successfully.' });
});

const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('department', 'name code');
  if (!course) throw new AppError('Course not found', 404);
  await logAudit({ req, action: 'UPDATE', resource: 'Course', resourceId: course._id, details: course.code });
  res.json({ success: true, data: course, message: 'Course updated successfully.' });
});

const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) throw new AppError('Course not found', 404);
  await logAudit({ req, action: 'DELETE', resource: 'Course', resourceId: course._id, details: course.code });
  res.json({ success: true, message: 'Course deleted successfully.' });
});

module.exports = { listCourses, getCourse, createCourse, updateCourse, deleteCourse };
