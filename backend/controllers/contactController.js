const ContactMessage = require('../models/ContactMessage');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { sendNotification } = require('../services/emailService');
const { logAudit } = require('../utils/audit');

const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone = '', subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    throw new AppError('Name, email, subject, and message are required.', 400);
  }
  const msg = await ContactMessage.create({ name, email, phone, subject, message });
  res.status(201).json({
    success: true,
    data: { id: msg._id, createdAt: msg.createdAt },
    message: 'Thank you for reaching out! Your enquiry has been submitted to our admissions office.',
  });
});

const listContactMessages = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const data = await ContactMessage.find(filter)
    .populate('respondedBy', 'fullName email')
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ success: true, data });
});

const updateContactStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes, replyMessage } = req.body;
  const msg = await ContactMessage.findById(req.params.id);
  if (!msg) throw new AppError('Enquiry not found', 404);

  if (status) msg.status = status;
  if (adminNotes !== undefined) msg.adminNotes = adminNotes;
  msg.respondedBy = req.user._id;
  msg.respondedAt = new Date();
  await msg.save();

  let emailStatus = 'not_applicable';
  if (replyMessage && replyMessage.trim()) {
    const n = await sendNotification({
      recipientEmail: msg.email,
      recipientRole: 'external',
      title: `Re: ${msg.subject}`,
      message: replyMessage.trim(),
      type: 'general',
      channel: 'email',
    });
    emailStatus = n.emailStatus;
  }

  await logAudit({ req, action: 'CONTACT_UPDATED', resource: 'ContactMessage', resourceId: msg._id, details: status });
  res.json({ success: true, data: msg, emailStatus, message: 'Enquiry updated successfully.' });
});

const deleteContactMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!msg) throw new AppError('Enquiry not found', 404);
  res.json({ success: true, message: 'Enquiry deleted.' });
});

module.exports = { submitContact, listContactMessages, updateContactStatus, deleteContactMessage };
