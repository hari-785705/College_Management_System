const Notification = require('../models/Notification');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const { sendNotification, isSmtpConfigured } = require('../services/emailService');

const listMyNotifications = asyncHandler(async (req, res) => {
  const filter = {
    $or: [{ recipientUser: req.user._id }, { recipientRole: req.user.role, recipientUser: { $exists: false } }],
  };
  const [data, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(50),
    Notification.countDocuments({ ...filter, isRead: false }),
  ]);
  res.json({ success: true, data, unreadCount });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notif = await Notification.findById(req.params.id);
  if (!notif) throw new AppError('Notification not found', 404);
  if (notif.recipientUser && String(notif.recipientUser) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Forbidden', 403);
  }
  notif.isRead = true;
  notif.readAt = new Date();
  await notif.save();
  res.json({ success: true, data: notif });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipientUser: req.user._id, isRead: false }, { isRead: true, readAt: new Date() });
  res.json({ success: true, message: 'All notifications marked as read.' });
});

// Admin: full email & notification history
const listAllHistory = asyncHandler(async (req, res) => {
  const { channel, emailStatus, type } = req.query;
  const filter = {};
  if (channel) filter.channel = channel;
  if (emailStatus) filter.emailStatus = emailStatus;
  if (type) filter.type = type;

  const data = await Notification.find(filter)
    .populate('recipientUser', 'fullName email role')
    .sort({ createdAt: -1 })
    .limit(150);

  res.json({ success: true, data, smtpConfigured: isSmtpConfigured() });
});

// Admin: send custom email / notification to a role or specific email
const sendCustomNotification = asyncHandler(async (req, res) => {
  const { targetType = 'email', recipientEmail, recipientRole, title, message, type = 'general', channel = 'both' } = req.body;
  if (!title || !message) throw new AppError('Title and message are required.', 400);

  if (targetType === 'email') {
    if (!recipientEmail) throw new AppError('Recipient email is required.', 400);
    const user = await User.findOne({ email: String(recipientEmail).toLowerCase() });
    const notif = await sendNotification({
      recipientUser: user?._id,
      recipientEmail,
      recipientRole: user?.role || 'external',
      title,
      message,
      type,
      channel,
    });
    return res.status(201).json({
      success: true,
      data: notif,
      emailStatus: notif.emailStatus,
      message:
        notif.emailStatus === 'sent'
          ? 'Email delivered successfully.'
          : notif.emailStatus === 'skipped_no_smtp'
            ? 'Notification logged in database (live SMTP is not configured in .env).'
            : `Email delivery failed: ${notif.emailError}`,
    });
  }

  const roleFilter = recipientRole === 'all' ? { isActive: true } : { role: recipientRole, isActive: true };
  const users = await User.find(roleFilter).select('_id email role').limit(150);
  let sentCount = 0;
  let skippedCount = 0;
  let failedCount = 0;

  for (const u of users) {
    const n = await sendNotification({
      recipientUser: u._id,
      recipientEmail: u.email,
      recipientRole: u.role,
      title,
      message,
      type,
      channel,
    });
    if (n.emailStatus === 'sent') sentCount += 1;
    else if (n.emailStatus === 'skipped_no_smtp') skippedCount += 1;
    else if (n.emailStatus === 'failed') failedCount += 1;
  }

  res.status(201).json({
    success: true,
    count: users.length,
    sentCount,
    skippedCount,
    failedCount,
    smtpConfigured: isSmtpConfigured(),
    message: `Processed ${users.length} recipient(s): ${sentCount} emails sent, ${skippedCount} skipped (no SMTP), ${failedCount} failed.`,
  });
});

module.exports = { listMyNotifications, markAsRead, markAllAsRead, listAllHistory, sendCustomNotification };
