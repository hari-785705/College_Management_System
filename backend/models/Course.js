const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Course name is required'], trim: true },
    code: { type: String, required: [true, 'Course code is required'], unique: true, uppercase: true, trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: [true, 'Department is required'] },
    duration: { type: String, required: [true, 'Duration is required'], trim: true },
    eligibility: { type: String, required: [true, 'Eligibility is required'], trim: true },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    availableSeats: { type: Number, required: [true, 'Available seats is required'], min: [0, 'Seats cannot be negative'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
