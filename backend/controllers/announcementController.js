const Announcement = require('../models/Announcement');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { sendNotification } = require('../services/emailService');
const { logAudit } = require('../utils/audit');

const listPublicAnnouncements = asyncHandler(async (req, res) => {
  const { category, limit = 20 } = req.query;
  const filter = { isPublished: true, targetAudience: { $in: ['All', 'Student'] } };
  if (category) filter.category = category;
  const data = await Announcement.find(filter)
    .populate('targetDepartments', 'name code')
    .sort({ isPinned: -1, createdAt: -1 })
    .limit(Math.min(50, Number(limit)));
  res.json({ success: true, data });
});

const listAnnouncements = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'student') {
    filter.isPublished = true;
    filter.targetAudience = { $in: ['All', 'Student'] };
  } else if (req.user.role === 'faculty') {
    filter.isPublished = true;
    filter.targetAudience = { $in: ['All', 'Faculty'] };
  }
  if (req.query.category) filter.category = req.query.category;

  const data = await Announcement.find(filter)
    .populate('targetDepartments', 'name code')
    .populate('createdBy', 'fullName role')
    .sort({ isPinned: -1, createdAt: -1 })
    .limit(100);
  res.json({ success: true, data });
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    createdBy: req.user._id,
  };
  if (req.user.role === 'faculty') {
    payload.targetAudience = ['Student'];
  }

  const ann = await Announcement.create(payload);

  // Optionally dispatch in-app / email notifications when broadcast is requested
  if (req.body.sendEmailBroadcast || ann.priority === 'Urgent') {
    const audience = ann.targetAudience || ['All'];
    const wantsStudents = audience.includes('All') || audience.includes('Student');
    const wantsFaculty = audience.includes('All') || audience.includes('Faculty');
    const deptFilter = ann.targetDepartments?.length ? { department: { $in: ann.targetDepartments } } : {};

    if (wantsStudents) {
      const students = await Student.find({ status: 'Active', ...deptFilter }).select('user email').limit(100);
      for (const s of students) {
        await sendNotification({
          recipientUser: s.user,
          recipientEmail: s.email,
          recipientRole: 'student',
          title: ann.title,
          message: ann.message,
          type: 'announcement',
          channel: req.body.sendEmailBroadcast ? 'both' : 'in_app',
          link: '/student/announcements',
        });
      }
    }
    if (wantsFaculty && req.user.role === 'admin') {
      const facs = await Faculty.find({ status: 'Active', ...deptFilter }).select('user email').limit(100);
      for (const f of facs) {
        await sendNotification({
          recipientUser: f.user,
          recipientEmail: f.email,
          recipientRole: 'faculty',
          title: ann.title,
          message: ann.message,
          type: 'announcement',
          channel: req.body.sendEmailBroadcast ? 'both' : 'in_app',
          link: '/faculty/announcements',
        });
      }
    }
  }

  await logAudit({ req, action: 'CREATE', resource: 'Announcement', resourceId: ann._id, details: ann.title });
  res.status(201).json({ success: true, data: ann, message: 'Announcement published successfully.' });
});

const updateAnnouncement = asyncHandler(async (req, res) => {
  const ann = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!ann) throw new AppError('Announcement not found', 404);
  await logAudit({ req, action: 'UPDATE', resource: 'Announcement', resourceId: ann._id, details: ann.title });
  res.json({ success: true, data: ann, message: 'Announcement updated.' });
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const ann = await Announcement.findByIdAndDelete(req.params.id);
  if (!ann) throw new AppError('Announcement not found', 404);
  await logAudit({ req, action: 'DELETE', resource: 'Announcement', resourceId: ann._id, details: ann.title });
  res.json({ success: true, message: 'Announcement deleted.' });
});

module.exports = {
  listPublicAnnouncements,
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
