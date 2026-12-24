const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    status: { type: String, enum: ['Present', 'Absent'], required: true },
  },
  { _id: false }
);

const attendanceSchema = new mongoose.Schema(
  {
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    year: { type: Number, required: true, min: 1, max: 4 },
    semester: { type: Number, required: true, min: 1, max: 8 },
    subject: { type: String, required: [true, 'Subject is required'], trim: true },
    subjectKey: { type: String, required: true, trim: true, lowercase: true },
    date: { type: Date, required: [true, 'Date is required'] },
    records: { type: [recordSchema], validate: [(v) => v.length > 0, 'At least one student record is required'] },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

// One attendance sheet per class + subject + day
attendanceSchema.index({ department: 1, year: 1, semester: 1, subjectKey: 1, date: 1 }, { unique: true });

attendanceSchema.pre('validate', function () {
  if (this.subject) this.subjectKey = this.subject.trim().toLowerCase();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
