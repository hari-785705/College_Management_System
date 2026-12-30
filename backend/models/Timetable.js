const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema(
  {
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    year: { type: Number, required: true, min: 1, max: 4 },
    semester: { type: Number, required: true, min: 1, max: 8 },
    section: { type: String, default: 'A', uppercase: true, trim: true },
    academicYear: { type: String, default: '2026-2027', trim: true },
    dayOfWeek: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
    },
    startTime: { type: String, required: true, match: [/^\d{2}:\d{2}$/, 'Use HH:MM format (24h)'] },
    endTime: { type: String, required: true, match: [/^\d{2}:\d{2}$/, 'Use HH:MM format (24h)'] },
    subjectCode: { type: String, required: true, uppercase: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    classroom: { type: String, required: true, uppercase: true, trim: true },
    sessionType: { type: String, enum: ['Lecture', 'Lab', 'Tutorial'], default: 'Lecture' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

timetableSchema.index({ department: 1, year: 1, semester: 1, section: 1, dayOfWeek: 1 });
timetableSchema.index({ faculty: 1, dayOfWeek: 1 });
timetableSchema.index({ classroom: 1, dayOfWeek: 1 });

module.exports = mongoose.model('Timetable', timetableSchema);
