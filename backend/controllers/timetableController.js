const Timetable = require('../models/Timetable');
const Faculty = require('../models/Faculty');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { logAudit } = require('../utils/audit');

const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
};

const overlaps = (startA, endA, startB, endB) => {
  return toMinutes(startA) < toMinutes(endB) && toMinutes(startB) < toMinutes(endA);
};

const listTimetable = asyncHandler(async (req, res) => {
  const { department, year, semester, section, faculty, dayOfWeek } = req.query;
  const filter = {};

  if (req.user.role === 'student') {
    filter.department = req.profile.department?._id || req.profile.department;
    filter.year = req.profile.year;
    filter.semester = req.profile.semester;
    filter.section = req.profile.section || 'A';
  } else if (req.user.role === 'faculty' && req.query.scope !== 'all') {
    filter.faculty = req.profile._id;
  } else {
    if (department) filter.department = department;
    if (year) filter.year = Number(year);
    if (semester) filter.semester = Number(semester);
    if (section) filter.section = String(section).toUpperCase();
    if (faculty) filter.faculty = faculty;
  }
  if (dayOfWeek) filter.dayOfWeek = dayOfWeek;

  const data = await Timetable.find(filter)
    .populate('department', 'name code')
    .populate('faculty', 'fullName facultyId designation')
    .sort({ startTime: 1 });

  res.json({ success: true, data });
});

async function checkConflicts({ dayOfWeek, startTime, endTime, faculty, classroom, department, year, semester, section, excludeId }) {
  const query = { dayOfWeek };
  if (excludeId) query._id = { $ne: excludeId };

  const sameDay = await Timetable.find(query).populate('faculty', 'fullName');
  for (const slot of sameDay) {
    if (!overlaps(startTime, endTime, slot.startTime, slot.endTime)) continue;

    if (String(slot.faculty?._id || slot.faculty) === String(faculty)) {
      throw new AppError(
        `Faculty conflict: ${slot.faculty?.fullName || 'Selected faculty'} is already scheduled on ${dayOfWeek} (${slot.startTime}-${slot.endTime}) in ${slot.classroom}.`,
        409
      );
    }
    if (String(slot.classroom).toUpperCase() === String(classroom).toUpperCase()) {
      throw new AppError(
        `Classroom conflict: Room ${classroom} is already booked on ${dayOfWeek} (${slot.startTime}-${slot.endTime}) for ${slot.subjectCode}.`,
        409
      );
    }
    if (
      String(slot.department) === String(department) &&
      Number(slot.year) === Number(year) &&
      Number(slot.semester) === Number(semester) &&
      String(slot.section).toUpperCase() === String(section || 'A').toUpperCase()
    ) {
      throw new AppError(
        `Class schedule conflict: This section already has ${slot.subjectCode} (${slot.startTime}-${slot.endTime}) on ${dayOfWeek}.`,
        409
      );
    }
  }
}

const createSlot = asyncHandler(async (req, res) => {
  const { department, year, semester, section = 'A', academicYear = '2026-2027', dayOfWeek, startTime, endTime, subjectCode, subjectName, faculty, classroom, sessionType } = req.body;
  if (toMinutes(endTime) <= toMinutes(startTime)) {
    throw new AppError('End time must be after start time.', 400);
  }
  const fac = await Faculty.findById(faculty);
  if (!fac) throw new AppError('Selected faculty not found.', 404);

  await checkConflicts({ dayOfWeek, startTime, endTime, faculty, classroom, department, year, semester, section });

  const slot = await Timetable.create({
    department,
    year: Number(year),
    semester: Number(semester),
    section: String(section).toUpperCase(),
    academicYear,
    dayOfWeek,
    startTime,
    endTime,
    subjectCode: String(subjectCode).toUpperCase(),
    subjectName,
    faculty,
    classroom: String(classroom).toUpperCase(),
    sessionType: sessionType || 'Lecture',
    createdBy: req.user._id,
  });

  const populated = await Timetable.findById(slot._id)
    .populate('department', 'name code')
    .populate('faculty', 'fullName facultyId designation');

  await logAudit({ req, action: 'CREATE', resource: 'Timetable', resourceId: slot._id, details: `${dayOfWeek} ${startTime}-${endTime} ${subjectCode}` });
  res.status(201).json({ success: true, data: populated, message: 'Timetable slot added successfully.' });
});

const updateSlot = asyncHandler(async (req, res) => {
  const slot = await Timetable.findById(req.params.id);
  if (!slot) throw new AppError('Timetable slot not found', 404);

  const merged = {
    department: req.body.department || slot.department,
    year: req.body.year || slot.year,
    semester: req.body.semester || slot.semester,
    section: req.body.section || slot.section,
    dayOfWeek: req.body.dayOfWeek || slot.dayOfWeek,
    startTime: req.body.startTime || slot.startTime,
    endTime: req.body.endTime || slot.endTime,
    faculty: req.body.faculty || slot.faculty,
    classroom: req.body.classroom || slot.classroom,
  };
  if (toMinutes(merged.endTime) <= toMinutes(merged.startTime)) {
    throw new AppError('End time must be after start time.', 400);
  }

  await checkConflicts({ ...merged, excludeId: slot._id });
  Object.assign(slot, req.body);
  await slot.save();

  const populated = await Timetable.findById(slot._id)
    .populate('department', 'name code')
    .populate('faculty', 'fullName facultyId designation');
  await logAudit({ req, action: 'UPDATE', resource: 'Timetable', resourceId: slot._id });
  res.json({ success: true, data: populated, message: 'Timetable slot updated.' });
});

const deleteSlot = asyncHandler(async (req, res) => {
  const slot = await Timetable.findByIdAndDelete(req.params.id);
  if (!slot) throw new AppError('Timetable slot not found', 404);
  await logAudit({ req, action: 'DELETE', resource: 'Timetable', resourceId: slot._id });
  res.json({ success: true, message: 'Timetable slot removed.' });
});

module.exports = { listTimetable, createSlot, updateSlot, deleteSlot };
