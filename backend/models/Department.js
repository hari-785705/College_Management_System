const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    code: { type: String, required: [true, 'Department code is required'], unique: true, uppercase: true, trim: true },
    name: { type: String, required: [true, 'Department name is required'], unique: true, trim: true },
    description: { type: String, default: '', trim: true },
    hod: { type: String, default: '', trim: true },
    building: { type: String, default: 'Academic Block A', trim: true },
    establishedYear: { type: Number, default: 2012 },
    totalSeats: { type: Number, default: 120, min: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema);
