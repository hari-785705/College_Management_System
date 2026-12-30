const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    credits: { type: Number, default: 3, min: 1, max: 6 },
    type: { type: String, enum: ['Theory', 'Practical', 'Elective'], default: 'Theory' },
  },
  { _id: true }
);

const courseSchema = new mongoose.Schema(
  {
    code: { type: String, required: [true, 'Course code is required'], unique: true, uppercase: true, trim: true },
    name: { type: String, required: [true, 'Course name is required'], trim: true },
    degree: { type: String, default: 'B.Tech', trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: [true, 'Department is required'] },
    duration: { type: String, required: true, default: '4 Years' },
    eligibility: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    totalSeats: { type: Number, default: 60, min: 1 },
    availableSeats: { type: Number, required: true, min: 0, default: 60 },
    semesterFee: { type: Number, default: 55000, min: 0 },
    subjects: { type: [subjectSchema], default: [] },
    highlights: { type: [String], default: [] },
  },
  { timestamps: true }
);

courseSchema.index({ department: 1 });

module.exports = mongoose.model('Course', courseSchema);
