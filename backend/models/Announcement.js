const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    message: { type: String, required: [true, 'Message is required'], trim: true },
    category: {
      type: String,
      enum: ['General', 'Academic', 'Exam', 'Event', 'Fee', 'Holiday', 'Urgent'],
      default: 'General',
    },
    priority: { type: String, enum: ['Low', 'Normal', 'High', 'Urgent'], default: 'Normal' },
    targetAudience: {
      type: [String],
      enum: ['All', 'Admin', 'Faculty', 'Student'],
      default: ['All'],
    },
    targetDepartments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
    eventDate: { type: Date },
    location: { type: String, default: '', trim: true },
    isPinned: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    expiresAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

announcementSchema.index({ isPublished: 1, isPinned: -1, createdAt: -1 });
announcementSchema.index({ category: 1, eventDate: 1 });

module.exports = mongoose.model('Announcement', announcementSchema);
