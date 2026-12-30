const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'GLOBAL', unique: true },
    collegeName: { type: String, default: 'Nexora Institute of Technology & Management' },
    shortName: { type: String, default: 'NITM' },
    tagline: { type: String, default: 'Shaping Future Engineers, Innovators & Global Leaders' },
    address: { type: String, default: 'Knowledge Corridor, HITEC City, Hyderabad, Telangana 500081, India' },
    email: { type: String, default: 'info@nitm.edu.in' },
    phone: { type: String, default: '+91 40 2345 6789' },
    website: { type: String, default: 'https://nitm.edu.in' },
    establishedYear: { type: Number, default: 2008 },
    placementPercentage: { type: Number, default: 94, min: 0, max: 100 },
    principalName: { type: String, default: 'Dr. Rameshwar Prasad' },
    principalMessage: {
      type: String,
      default:
        'At Nexora Institute of Technology & Management, we cultivate analytical rigor, ethical leadership, and real-world engineering craftsmanship. Our digital-first campus empowers students, faculty, and administrators to thrive in an interconnected world.',
    },
    attendanceThreshold: { type: Number, default: 75, min: 50, max: 95 },
    currentAcademicYear: { type: String, default: '2026-2027' },
    enableEmailNotifications: { type: Boolean, default: true },
    socialLinks: {
      linkedin: { type: String, default: 'https://linkedin.com' },
      twitter: { type: String, default: 'https://twitter.com' },
      instagram: { type: String, default: 'https://instagram.com' },
      youtube: { type: String, default: 'https://youtube.com' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Setting', settingSchema);
