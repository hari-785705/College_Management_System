const mongoose = require('mongoose');

const idCardSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, unique: true },
    cardNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    verificationToken: { type: String, required: true, unique: true },
    academicYear: { type: String, required: true, trim: true },
    validFrom: { type: Date, required: true },
    validUntil: { type: Date, required: true },
    bloodGroup: { type: String, default: '' },
    qrPayloadUrl: { type: String, required: true },
    qrDataUrl: { type: String, required: true },
    issuedAt: { type: Date, default: Date.now },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    revokedReason: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('IDCard', idCardSchema);
