const AuditLog = require('../models/AuditLog');

async function logAudit({ req, action, resource, resourceId = '', details = '', status = 'Success' }) {
  try {
    await AuditLog.create({
      actor: req?.user?._id,
      actorRole: req?.user?.role || 'public',
      actorEmail: req?.user?.email || '',
      action,
      resource,
      resourceId: resourceId ? String(resourceId) : '',
      details,
      ipAddress: req?.ip || req?.headers?.['x-forwarded-for'] || '',
      status,
    });
  } catch (err) {
    console.error('Audit log write failed:', err.message);
  }
}

module.exports = { logAudit };
