const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: [true, 'Student ID is required'], unique: true, trim: true, uppercase: true },
    fullName: { type: String, required: [true, 'Full name is required'], trim: true, minlength: [2, 'Name is too short'] },
    rollNumber: { type: String, required: [true, 'Roll number is required'], unique: true, trim: true, uppercase: true },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'] },
    mobile: { type: String, required: [true, 'Mobile number is required'], match: [/^[0-9]{10}$/, 'Mobile number must be 10 digits'] },
    gender: { type: String, required: [true, 'Gender is required'], enum: { values: ['Male', 'Female', 'Other'], message: 'Gender must be Male, Female or Other' } },
    dob: { type: Date, required: [true, 'Date of birth is required'] },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: [true, 'Department is required'] },
    year: { type: Number, required: [true, 'Year is required'], min: [1, 'Year must be between 1 and 4'], max: [4, 'Year must be between 1 and 4'] },
    semester: { type: Number, required: [true, 'Semester is required'], min: [1, 'Semester must be between 1 and 8'], max: [8, 'Semester must be between 1 and 8'] },
    address: { type: String, required: [true, 'Address is required'], trim: true },
    photo: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
