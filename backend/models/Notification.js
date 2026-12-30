const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipientUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    recipientEmail: { type: String, lowercase: true, trim: true },
    recipientRole: { type: String, enum: ['admin', 'faculty', 'student', 'external', 'all'], default: 'all' },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: [
        'registration',
        'welcome',
        'fee_confirmation',
        'fee_reminder',
        'attendance_shortage',
        'result_published',
        'timetable_change',
        'announcement',
        'password_reset',
        'general',
      ],
      default: 'general',
    },
    channel: { type: String, enum: ['in_app', 'email', 'both'], default: 'in_app' },
    link: { type: String, default: '' },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
    emailStatus: {
      type: String,
      enum: ['not_applicable', 'pending', 'sent', 'skipped_no_smtp', 'failed'],
      default: 'not_applicable',
    },
    emailError: { type: String, default: '' },
    emailMessageId: { type: String, default: '' },
    sentAt: { type: Date },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

notificationSchema.index({ recipientUser: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ channel: 1, emailStatus: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
