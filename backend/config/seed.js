/* Run with: npm run seed   (WARNING: wipes all collections and inserts sample data) */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const Admin = require('../models/Admin');
const Department = require('../models/Department');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Announcement = require('../models/Announcement');

const depts = [
  { name: 'Computer Science Engineering', code: 'CSE', hod: 'Dr. Ananya Rao' },
  { name: 'Information Technology', code: 'IT', hod: 'Dr. Vikram Shah' },
  { name: 'Electronics and Communication Engineering', code: 'ECE', hod: 'Dr. Meera Nair' },
  { name: 'Electrical and Electronics Engineering', code: 'EEE', hod: 'Dr. Suresh Iyer' },
  { name: 'Mechanical Engineering', code: 'MECH', hod: 'Dr. Rajesh Kulkarni' },
  { name: 'Civil Engineering', code: 'CIVIL', hod: 'Dr. Lakshmi Prasad' },
  { name: 'Artificial Intelligence and Machine Learning', code: 'AIML', hod: 'Dr. Kavitha Menon' },
  { name: 'Data Science', code: 'DS', hod: 'Dr. Arjun Malhotra' },
].map((d) => ({ ...d, description: `Department of ${d.name}` }));

const courseInfo = {
  CSE: ['Computer Science Engineering', 'CSE101', 'Programming, algorithms, systems, networks and software engineering.'],
  IT: ['Information Technology', 'IT102', 'Web technologies, databases, cloud computing and information security.'],
  ECE: ['Electronics and Communication Engineering', 'ECE103', 'VLSI, embedded systems, signal processing and communication systems.'],
  EEE: ['Electrical and Electronics Engineering', 'EEE104', 'Power systems, machines, control systems and renewable energy.'],
  MECH: ['Mechanical Engineering', 'ME105', 'Thermodynamics, design, manufacturing, robotics and automotive engineering.'],
  CIVIL: ['Civil Engineering', 'CE106', 'Structural design, surveying, transportation and environmental engineering.'],
  AIML: ['Artificial Intelligence and Machine Learning', 'AI107', 'Machine learning, deep learning, NLP, computer vision and AI ethics.'],
  DS: ['Data Science', 'DS108', 'Statistics, big data, analytics, visualization and applied machine learning.'],
};

const facultyList = [
  ['Dr. Ananya Rao', 'CSE', 'Professor', 'Ph.D. Computer Science', 18],
  ['Prof. Karthik Reddy', 'CSE', 'Associate Professor', 'M.Tech Software Engineering', 11],
  ['Dr. Vikram Shah', 'IT', 'Professor', 'Ph.D. Information Systems', 16],
  ['Prof. Neha Gupta', 'IT', 'Assistant Professor', 'M.Tech IT', 6],
  ['Dr. Meera Nair', 'ECE', 'Professor', 'Ph.D. VLSI Design', 17],
  ['Prof. Rohan Das', 'ECE', 'Assistant Professor', 'M.Tech Communication Systems', 5],
  ['Dr. Suresh Iyer', 'EEE', 'Professor', 'Ph.D. Power Systems', 20],
  ['Dr. Rajesh Kulkarni', 'MECH', 'Professor', 'Ph.D. Thermal Engineering', 19],
  ['Dr. Lakshmi Prasad', 'CIVIL', 'Professor', 'Ph.D. Structural Engineering', 15],
  ['Dr. Kavitha Menon', 'AIML', 'Associate Professor', 'Ph.D. Machine Learning', 10],
  ['Prof. Imran Sheikh', 'AIML', 'Assistant Professor', 'M.Tech AI', 4],
  ['Dr. Arjun Malhotra', 'DS', 'Associate Professor', 'Ph.D. Statistics', 12],
];

const firstNames = ['Aarav', 'Diya', 'Rohan', 'Ishita', 'Kabir', 'Ananya', 'Vihaan', 'Saanvi', 'Arjun', 'Meera', 'Aditya', 'Priya', 'Karan', 'Neha', 'Siddharth', 'Pooja', 'Rahul', 'Sneha', 'Varun', 'Kavya'];
const lastNames = ['Sharma', 'Reddy', 'Patel', 'Nair', 'Verma', 'Iyer', 'Gupta', 'Singh', 'Rao', 'Das'];

async function seed() {
  await connectDB();
  await Promise.all([Admin, Department, Course, Faculty, Student, Attendance, Announcement].map((m) => m.deleteMany({})));

  const admin = await Admin.create({
    name: process.env.SEED_ADMIN_NAME || 'Super Admin',
    username: 'superadmin',
    email: (process.env.SEED_ADMIN_EMAIL || 'admin@college.edu').toLowerCase(),
    mobile: '9876543210',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin@12345',
    role: 'superadmin',
  });

  const departments = await Department.insertMany(depts);
  const byCode = Object.fromEntries(departments.map((d) => [d.code, d]));

  await Course.insertMany(
    departments.map((d, i) => ({
      name: courseInfo[d.code][0],
      code: courseInfo[d.code][1],
      department: d._id,
      duration: '4 Years',
      eligibility: '10+2 with Physics, Chemistry & Mathematics (min. 60%)',
      description: courseInfo[d.code][2],
      availableSeats: 40 + ((i * 7) % 5) * 10,
    }))
  );

  await Faculty.insertMany(
    facultyList.map(([name, code, designation, qualification, experience], i) => ({
      name,
      email: `${name.toLowerCase().replace(/[^a-z ]/g, '').replace(/ +/g, '.')}@college.edu`,
      mobile: `98${String(10000000 + i * 91357).slice(0, 8)}`,
      department: byCode[code]._id,
      designation,
      qualification,
      experience,
    }))
  );

  const students = [];
  for (let i = 0; i < 48; i += 1) {
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[(i * 3) % lastNames.length];
    const dept = departments[i % departments.length];
    const year = (i % 4) + 1;
    const semester = year * 2 - (i % 2);
    const n = String(i + 1).padStart(3, '0');
    students.push({
      studentId: `STU2026${n}`,
      fullName: `${fn} ${ln}`,
      rollNumber: `${dept.code}${20 + (4 - year)}${n}`,
      email: `${fn}.${ln}${n}@student.college.edu`.toLowerCase(),
      mobile: `9${String(100000000 + i * 7919)}`,
      gender: ['Diya', 'Ishita', 'Ananya', 'Saanvi', 'Meera', 'Priya', 'Neha', 'Pooja', 'Sneha', 'Kavya'].includes(fn) ? 'Female' : 'Male',
      dob: new Date(Date.UTC(2002 + (i % 4), i % 12, (i % 27) + 1)),
      department: dept._id,
      year,
      semester,
      address: `${10 + i}, Green Park Colony, Hyderabad, Telangana`,
      photo: '',
    });
  }
  const savedStudents = await Student.insertMany(students);

  // Attendance for the last 7 days (one subject per class group)
  const groups = {};
  savedStudents.forEach((s) => {
    const k = `${s.department}-${s.year}-${s.semester}`;
    (groups[k] = groups[k] || []).push(s);
  });
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const sheets = [];
  Object.values(groups).forEach((list, gi) => {
    for (let d = 0; d < 7; d += 1) {
      sheets.push({
        department: list[0].department,
        year: list[0].year,
        semester: list[0].semester,
        subject: 'Core Subject',
        subjectKey: 'core subject',
        date: new Date(today - d * 86400000),
        markedBy: admin._id,
        records: list.map((s, si) => ({ student: s._id, status: (si * 5 + d * 3 + gi) % 7 === 0 ? 'Absent' : 'Present' })),
      });
    }
  });
  await Attendance.insertMany(sheets);

  const inDays = (n) => new Date(Date.now() + n * 86400000);
  await Announcement.insertMany([
    { title: 'Admissions Open for 2026-27', message: 'Applications for all B.Tech programmes are now open. Apply before 30 June.', type: 'announcement' },
    { title: 'Semester Examination Timetable Released', message: 'The end-semester timetable is available at the examination cell notice board.', type: 'announcement' },
    { title: 'Campus Placement Drive: Top MNCs', message: 'Registrations are open for the placement drive starting next month.', type: 'announcement' },
    { title: 'Scholarship Applications', message: 'Merit-cum-means scholarship forms must be submitted to the accounts office.', type: 'announcement' },
    { title: 'Annual Tech Fest - TechNova 2026', message: 'Hackathons, robotics, coding contests and guest talks.', type: 'event', eventDate: inDays(12) },
    { title: 'Annual Sports Meet', message: 'Inter-department athletics, cricket, football and badminton.', type: 'event', eventDate: inDays(25) },
    { title: 'Alumni Meet 2026', message: 'Reconnect with former classmates and mentors at the main auditorium.', type: 'event', eventDate: inDays(40) },
  ]);

  console.log('\nSeed complete: 8 departments, 8 courses, 12 faculty, 48 students, attendance for 7 days, 7 announcements.');
  console.log(`Super admin login -> email: ${admin.email}  password: ${process.env.SEED_ADMIN_PASSWORD || 'Admin@12345'}`);
  console.log('Change this password after the first login (Settings page).\n');
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
