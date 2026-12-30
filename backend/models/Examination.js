const mongoose = require('mongoose');

const examSubjectSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    maxInternal: { type: Number, default: 30, min: 0 },
    maxExternal: { type: Number, default: 70, min: 0 },
    maxPractical: { type: Number, default: 0, min: 0 },
    passMarks: { type: Number, default: 40, min: 0 },
    credits: { type: Number, default: 3, min: 1, max: 6 },
    examDate: { type: Date },
  },
  { _id: true }
);

const examinationSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Exam title is required'], trim: true },
    examCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    examType: { type: String, enum: ['Internal', 'Midterm', 'Semester', 'Practical'], default: 'Semester' },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    year: { type: Number, required: true, min: 1, max: 4 },
    semester: { type: Number, required: true, min: 1, max: 8 },
    academicYear: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    subjects: { type: [examSubjectSchema], default: [] },
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date },
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

examinationSchema.index({ department: 1, semester: 1, academicYear: 1 });

module.exports = mongoose.model('Examination', examinationSchema);
