const Department = require('../models/Department');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Course = require('../models/Course');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { logAudit } = require('../utils/audit');

const listDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find().sort({ name: 1 }).lean();
  const [studentCounts, facultyCounts, courseCounts] = await Promise.all([
    Student.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]),
    Faculty.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]),
    Course.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]),
  ]);

  const sMap = Object.fromEntries(studentCounts.map((x) => [String(x._id), x.count]));
  const fMap = Object.fromEntries(facultyCounts.map((x) => [String(x._id), x.count]));
  const cMap = Object.fromEntries(courseCounts.map((x) => [String(x._id), x.count]));

  const data = departments.map((d) => ({
    ...d,
    studentCount: sMap[String(d._id)] || 0,
    facultyCount: fMap[String(d._id)] || 0,
    courseCount: cMap[String(d._id)] || 0,
  }));

  res.json({ success: true, data });
});

const getDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findById(req.params.id);
  if (!dept) throw new AppError('Department not found', 404);
  res.json({ success: true, data: dept });
});

const createDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.create(req.body);
  await logAudit({ req, action: 'CREATE', resource: 'Department', resourceId: dept._id, details: dept.name });
  res.status(201).json({ success: true, data: dept, message: 'Department created successfully.' });
});

const updateDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!dept) throw new AppError('Department not found', 404);
  await logAudit({ req, action: 'UPDATE', resource: 'Department', resourceId: dept._id, details: dept.name });
  res.json({ success: true, data: dept, message: 'Department updated successfully.' });
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const inUse = await Promise.all([
    Student.countDocuments({ department: req.params.id }),
    Faculty.countDocuments({ department: req.params.id }),
    Course.countDocuments({ department: req.params.id }),
  ]);
  if (inUse.some((n) => n > 0)) {
    throw new AppError('Cannot delete department while students, faculty, or courses are linked to it.', 400);
  }
  const dept = await Department.findByIdAndDelete(req.params.id);
  if (!dept) throw new AppError('Department not found', 404);
  await logAudit({ req, action: 'DELETE', resource: 'Department', resourceId: dept._id, details: dept.name });
  res.json({ success: true, message: 'Department deleted successfully.' });
});

module.exports = { listDepartments, getDepartment, createDepartment, updateDepartment, deleteDepartment };
