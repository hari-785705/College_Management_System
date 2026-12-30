const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    studentId: { type: String, required: [true, 'Student ID is required'], unique: true, uppercase: true, trim: true },
    fullName: { type: String, required: [true, 'Full name is required'], trim: true, minlength: 2 },
    rollNumber: { type: String, required: [true, 'Roll number is required'], unique: true, uppercase: true, trim: true },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    mobile: { type: String, required: [true, 'Mobile number is required'], match: [/^[0-9]{10}$/, 'Mobile must be 10 digits'] },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    dob: { type: Date, required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    year: { type: Number, required: true, min: 1, max: 4 },
    semester: { type: Number, required: true, min: 1, max: 8 },
    section: { type: String, default: 'A', uppercase: true, trim: true },
    address: { type: String, required: true, trim: true },
    bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''], default: '' },
    guardianName: { type: String, default: '', trim: true },
    guardianMobile: { type: String, default: '', trim: true },
    photo: { type: String, default: '' },
    admissionDate: { type: Date, default: Date.now },
    academicYear: { type: String, default: '2026-2027' },
    status: { type: String, enum: ['Active', 'Graduated', 'Suspended', 'On Leave'], default: 'Active' },
  },
  { timestamps: true }
);

studentSchema.index({ department: 1, year: 1, semester: 1 });
studentSchema.index({ fullName: 'text', rollNumber: 'text', email: 'text' });

module.exports = mongoose.model('Student', studentSchema);
