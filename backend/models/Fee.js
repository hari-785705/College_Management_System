const mongoose = require('mongoose');

const feeCategorySchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['Tuition Fees', 'Examination Fees', 'Laboratory Fees', 'Library Fees', 'Transportation Fees', 'Hostel Fees', 'Other Fees'],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    description: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    academicYear: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    categories: { type: [feeCategorySchema], required: true, validate: [(arr) => arr.length > 0, 'At least one fee category is required'] },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    pendingAmount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Paid', 'Partial', 'Pending', 'Overdue'],
      default: 'Pending',
    },
    lastReminderAt: { type: Date },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

feeSchema.index({ student: 1, academicYear: 1, semester: 1 }, { unique: true });
feeSchema.index({ status: 1, dueDate: 1 });

feeSchema.pre('validate', function (next) {
  if (Array.isArray(this.categories) && this.categories.length > 0) {
    this.totalAmount = this.categories.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  }
  this.paidAmount = Math.max(0, Number(this.paidAmount || 0));
  this.pendingAmount = Math.max(0, this.totalAmount - this.paidAmount);
  if (this.pendingAmount <= 0 && this.totalAmount > 0) {
    this.status = 'Paid';
  } else if (this.paidAmount > 0 && this.pendingAmount > 0) {
    this.status = 'Partial';
  } else if (this.dueDate && new Date(this.dueDate) < new Date() && this.pendingAmount > 0) {
    this.status = 'Overdue';
  } else {
    this.status = 'Pending';
  }
  next();
});

module.exports = mongoose.model('Fee', feeSchema);
