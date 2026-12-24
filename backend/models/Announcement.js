const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 150 },
    message: { type: String, required: [true, 'Message is required'], trim: true },
    type: { type: String, enum: ['announcement', 'event'], default: 'announcement' },
    eventDate: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Announcement', announcementSchema);
