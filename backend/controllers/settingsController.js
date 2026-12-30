const Setting = require('../models/Setting');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../middleware/asyncHandler');
const { isSmtpConfigured } = require('../services/emailService');
const { getPaymentConfig } = require('../services/paymentService');
const { logAudit } = require('../utils/audit');

const getSettings = asyncHandler(async (req, res) => {
  let settings = await Setting.findOne({ singletonKey: 'GLOBAL' });
  if (!settings) {
    settings = await Setting.create({ singletonKey: 'GLOBAL' });
  }
  res.json({
    success: true,
    data: settings,
    integrations: {
      smtpConfigured: isSmtpConfigured(),
      payment: getPaymentConfig(),
    },
  });
});

const updateSettings = asyncHandler(async (req, res) => {
  const settings = await Setting.findOneAndUpdate(
    { singletonKey: 'GLOBAL' },
    { $set: req.body },
    { new: true, upsert: true, runValidators: true }
  );
  await logAudit({ req, action: 'SETTINGS_UPDATED', resource: 'Setting', resourceId: settings._id });
  res.json({ success: true, data: settings, message: 'College settings updated successfully.' });
});

const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, data: logs });
});

module.exports = { getSettings, updateSettings, getAuditLogs };
