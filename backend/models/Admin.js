const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    fullName: { type: String, required: [true, 'Admin name is required'], trim: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, match: [/^[0-9]{10}$/, 'Mobile must be 10 digits'] },
    designation: { type: String, default: 'ERP Administrator', trim: true },
    isSuperAdmin: { type: Boolean, default: false },
    permissions: {
      type: [String],
      default: ['all'],
    },
    photo: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', adminSchema);
