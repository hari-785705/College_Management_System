const crypto = require('crypto');
const QRCode = require('qrcode');
const IDCard = require('../models/IDCard');
const Setting = require('../models/Setting');

async function generateOrUpdateIdCard(student, issuedByUserId = null) {
  const settings = (await Setting.findOne({ singletonKey: 'GLOBAL' })) || {};
  const academicYear = student.academicYear || settings.currentAcademicYear || '2026-2027';

  let existing = await IDCard.findOne({ student: student._id });
  const verificationToken = existing?.verificationToken || crypto.randomBytes(24).toString('hex');
  const cardNumber = existing?.cardNumber || `NITM-ID-${String(student.rollNumber || student.studentId).replace(/[^A-Z0-9]/gi, '').toUpperCase()}`;
  const verifyBase = (process.env.PUBLIC_VERIFY_BASE_URL || 'http://localhost:5173/verify-id').replace(/\/$/, '');
  const qrPayloadUrl = `${verifyBase}/${verificationToken}`;

  const qrDataUrl = await QRCode.toDataURL(qrPayloadUrl, {
    width: 240,
    margin: 1,
    color: { dark: '#0B1B3B', light: '#FFFFFF' },
  });

  const validFrom = existing?.validFrom || new Date();
  const validUntil = new Date();
  validUntil.setFullYear(validUntil.getFullYear() + Math.max(1, 5 - Number(student.year || 1)));

  if (existing) {
    existing.academicYear = academicYear;
    existing.bloodGroup = student.bloodGroup || existing.bloodGroup || '';
    existing.qrPayloadUrl = qrPayloadUrl;
    existing.qrDataUrl = qrDataUrl;
    existing.validUntil = validUntil;
    existing.isActive = true;
    existing.revokedReason = '';
    if (issuedByUserId) existing.issuedBy = issuedByUserId;
    await existing.save();
    return existing;
  }

  return IDCard.create({
    student: student._id,
    cardNumber,
    verificationToken,
    academicYear,
    validFrom,
    validUntil,
    bloodGroup: student.bloodGroup || '',
    qrPayloadUrl,
    qrDataUrl,
    issuedBy: issuedByUserId || undefined,
  });
}

module.exports = { generateOrUpdateIdCard };
