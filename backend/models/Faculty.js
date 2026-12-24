const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Faculty name is required'], trim: true },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'] },
    mobile: { type: String, required: [true, 'Mobile number is required'], match: [/^[0-9]{10}$/, 'Mobile number must be 10 digits'] },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: [true, 'Department is required'] },
    designation: { type: String, required: [true, 'Designation is required'], trim: true },
    qualification: { type: String, trim: true, default: '' },
    experience: { type: Number, min: [0, 'Experience cannot be negative'], default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Faculty', facultySchema);
