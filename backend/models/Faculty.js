const mongoose = require('mongoose');

const assignedClassSchema = new mongoose.Schema(
  {
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    year: { type: Number, required: true, min: 1, max: 4 },
    semester: { type: Number, required: true, min: 1, max: 8 },
    section: { type: String, default: 'A', uppercase: true },
    subjectCode: { type: String, required: true, uppercase: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const facultySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    facultyId: { type: String, required: [true, 'Faculty ID is required'], unique: true, uppercase: true, trim: true },
    fullName: { type: String, required: [true, 'Full name is required'], trim: true },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    mobile: { type: String, required: [true, 'Mobile number is required'], match: [/^[0-9]{10}$/, 'Mobile must be 10 digits'] },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    designation: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    specialization: { type: String, default: '', trim: true },
    experienceYears: { type: Number, default: 1, min: 0 },
    assignedSubjects: { type: [String], default: [] },
    assignedClasses: { type: [assignedClassSchema], default: [] },
    joiningDate: { type: Date, default: Date.now },
    photo: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'On Leave', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

facultySchema.index({ department: 1 });

module.exports = mongoose.model('Faculty', facultySchema);
