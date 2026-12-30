const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    status: { type: String, enum: ['Present', 'Absent', 'Late'], required: true, default: 'Present' },
    remarks: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const attendanceSchema = new mongoose.Schema(
  {
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    year: { type: Number, required: true, min: 1, max: 4 },
    semester: { type: Number, required: true, min: 1, max: 8 },
    section: { type: String, default: 'A', uppercase: true, trim: true },
    subjectCode: { type: String, required: true, uppercase: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
    date: { type: Date, required: true },
    records: { type: [attendanceRecordSchema], default: [] },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    locked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

attendanceSchema.index(
  { department: 1, year: 1, semester: 1, section: 1, subjectCode: 1, date: 1 },
  { unique: true }
);
attendanceSchema.index({ 'records.student': 1, date: -1 });
attendanceSchema.index({ faculty: 1, date: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
