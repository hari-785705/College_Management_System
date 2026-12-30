const mongoose = require('mongoose');

const subjectMarkSchema = new mongoose.Schema(
  {
    subjectCode: { type: String, required: true, uppercase: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
    internalMarks: { type: Number, default: 0, min: 0 },
    externalMarks: { type: Number, default: 0, min: 0 },
    practicalMarks: { type: Number, default: 0, min: 0 },
    totalMarks: { type: Number, default: 0, min: 0 },
    maxTotal: { type: Number, default: 100, min: 1 },
    passMarks: { type: Number, default: 40, min: 0 },
    credits: { type: Number, default: 3, min: 1, max: 6 },
    grade: { type: String, default: 'F' },
    gradePoint: { type: Number, default: 0, min: 0, max: 10 },
    status: { type: String, enum: ['Pass', 'Fail'], default: 'Fail' },
  },
  { _id: false }
);

const resultSchema = new mongoose.Schema(
  {
    examination: { type: mongoose.Schema.Types.ObjectId, ref: 'Examination', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    academicYear: { type: String, required: true, trim: true },
    marks: { type: [subjectMarkSchema], default: [] },
    totalObtained: { type: Number, default: 0 },
    totalMax: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    sgpa: { type: Number, default: 0 },
    overallStatus: { type: String, enum: ['Pass', 'Fail'], default: 'Fail' },
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

resultSchema.index({ examination: 1, student: 1 }, { unique: true });
resultSchema.index({ student: 1, semester: 1 });

module.exports = mongoose.model('Result', resultSchema);
