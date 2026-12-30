const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    receiptNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    fee: { type: mongoose.Schema.Types.ObjectId, ref: 'Fee', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'INR', uppercase: true },
    gateway: { type: String, enum: ['razorpay', 'razorpay_test', 'offline'], default: 'razorpay_test' },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String, sparse: true },
    razorpaySignature: { type: String },
    transactionId: { type: String, sparse: true },
    paymentMethod: { type: String, default: 'Online' },
    status: {
      type: String,
      enum: ['Paid', 'Pending', 'Failed', 'Refunded'],
      default: 'Pending',
      index: true,
    },
    verifiedServerSide: { type: Boolean, default: false },
    paidAt: { type: Date },
    failureReason: { type: String, default: '' },
    refundedAt: { type: Date },
    refundReason: { type: String, default: '' },
    notes: { type: String, default: '', trim: true },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

paymentSchema.index({ student: 1, createdAt: -1 });
paymentSchema.index({ fee: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
