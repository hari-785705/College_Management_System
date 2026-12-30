/* Run with: npm run seed
 * Populates realistic sample data across ALL collections including Admin, Faculty, and Student logins.
 * WARNING: Wipes existing ERP collections before seeding!
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const crypto = require('crypto');
const mongoose = require('mongoose');
const QRCode = require('qrcode');
const connectDB = require('./db');

const User = require('../models/User');
const Admin = require('../models/Admin');
const Department = require('../models/Department');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const Payment = require('../models/Payment');
const Examination = require('../models/Examination');
const Result = require('../models/Result');
const Timetable = require('../models/Timetable');
const IDCard = require('../models/IDCard');
const Announcement = require('../models/Announcement');
const Notification = require('../models/Notification');
const ContactMessage = require('../models/ContactMessage');
const AuditLog = require('../models/AuditLog');
const Setting = require('../models/Setting');
const InviteToken = require('../models/InviteToken');
const { computeResultSummary } = require('../utils/gradeCalculator');

const deptData = [
  { code: 'CSE', name: 'Computer Science Engineering', hod: 'Dr. Ananya Rao', building: 'Block A - Turing Hall', establishedYear: 2008, totalSeats: 180 },
  { code: 'IT', name: 'Information Technology', hod: 'Dr. Vikram Shah', building: 'Block A - Info Wing', establishedYear: 2009, totalSeats: 120 },
  { code: 'ECE', name: 'Electronics and Communication Engineering', hod: 'Dr. Meera Nair', building: 'Block B - Tesla Wing', establishedYear: 2008, totalSeats: 120 },
  { code: 'EEE', name: 'Electrical and Electronics Engineering', hod: 'Dr. Suresh Iyer', building: 'Block B - Faraday Hall', establishedYear: 2010, totalSeats: 60 },
  { code: 'MECH', name: 'Mechanical Engineering', hod: 'Dr. Rajesh Kulkarni', building: 'Block C - Visvesvaraya', establishedYear: 2008, totalSeats: 60 },
  { code: 'CIVIL', name: 'Civil Engineering', hod: 'Dr. Lakshmi Prasad', building: 'Block C - Structural Wing', establishedYear: 2011, totalSeats: 60 },
  { code: 'AIML', name: 'Artificial Intelligence and Machine Learning', hod: 'Dr. Kavitha Menon', building: 'Block D - Innovation Hub', establishedYear: 2020, totalSeats: 120 },
  { code: 'DS', name: 'Data Science', hod: 'Dr. Arjun Malhotra', building: 'Block D - Analytics Tower', establishedYear: 2021, totalSeats: 60 },
];

const courseMeta = {
  CSE: { code: 'BTCSE', seats: 180, fee: 62000, desc: 'Full-stack engineering, distributed systems, algorithms, cybersecurity, and cloud-native software architecture.', subjects: [['CS301', 'Data Structures & Algorithms', 3, 4], ['CS302', 'Database Management Systems', 3, 4], ['CS303', 'Operating Systems', 3, 3], ['CS304', 'Computer Networks', 3, 3]] },
  IT: { code: 'BTIT', seats: 120, fee: 58000, desc: 'Enterprise software engineering, web platforms, database systems, DevOps, and information security.', subjects: [['IT301', 'Web Technologies', 3, 4], ['IT302', 'Software Engineering', 3, 3], ['IT303', 'Cloud Computing', 3, 4], ['IT304', 'Information Security', 3, 3]] },
  ECE: { code: 'BTECE', seats: 120, fee: 56000, desc: 'VLSI design, embedded IoT systems, digital signal processing, and next-gen 5G/6G communications.', subjects: [['EC301', 'Digital Signal Processing', 3, 4], ['EC302', 'VLSI Design', 3, 4], ['EC303', 'Embedded Systems', 3, 3], ['EC304', 'Communication Theory', 3, 3]] },
  EEE: { code: 'BTEEE', seats: 60, fee: 52000, desc: 'Smart grids, power electronics, electric vehicles, renewable energy integration, and control engineering.', subjects: [['EE301', 'Power Systems I', 3, 4], ['EE302', 'Control Systems', 3, 4], ['EE303', 'Electrical Machines', 3, 3]] },
  MECH: { code: 'BTME', seats: 60, fee: 50000, desc: 'CAD/CAM, thermal systems, precision manufacturing, industrial robotics, and automotive design.', subjects: [['ME301', 'Thermodynamics', 3, 4], ['ME302', 'Fluid Mechanics', 3, 4], ['ME303', 'Manufacturing Processes', 3, 3]] },
  CIVIL: { code: 'BTCE', seats: 60, fee: 48000, desc: 'Structural engineering, smart urban infrastructure, GIS surveying, and sustainable green construction.', subjects: [['CE301', 'Structural Analysis', 3, 4], ['CE302', 'Geotechnical Engineering', 3, 4], ['CE303', 'Hydrology & Water Resources', 3, 3]] },
  AIML: { code: 'BTAIML', seats: 120, fee: 68000, desc: 'Deep learning, LLMs, computer vision, reinforcement learning, MLOps, and responsible AI governance.', subjects: [['AI301', 'Machine Learning', 3, 4], ['AI302', 'Deep Learning', 3, 4], ['AI303', 'Natural Language Processing', 3, 3], ['AI304', 'Computer Vision', 3, 3]] },
  DS: { code: 'BTDS', seats: 60, fee: 65000, desc: 'Statistical inference, big data pipelines, visual analytics, predictive modeling, and decision science.', subjects: [['DS301', 'Probability & Statistics', 3, 4], ['DS302', 'Big Data Analytics', 3, 4], ['DS303', 'Data Visualization', 3, 3]] },
};

const facultySeed = [
  ['FAC001', 'Dr. Ananya Rao', 'ananya.rao@nitm.edu.in', 'CSE', 'Professor & HOD', 'Ph.D. Computer Science', 'Distributed Systems', 18, ['CS301', 'CS302']],
  ['FAC002', 'Prof. Karthik Reddy', 'karthik.reddy@nitm.edu.in', 'CSE', 'Associate Professor', 'M.Tech Software Engineering', 'Cloud & OS', 11, ['CS303', 'CS304']],
  ['FAC003', 'Dr. Vikram Shah', 'vikram.shah@nitm.edu.in', 'IT', 'Professor & HOD', 'Ph.D. Information Systems', 'Cloud Security', 16, ['IT301', 'IT303']],
  ['FAC004', 'Prof. Neha Gupta', 'neha.gupta@nitm.edu.in', 'IT', 'Assistant Professor', 'M.Tech IT', 'Full Stack Web', 6, ['IT302', 'IT304']],
  ['FAC005', 'Dr. Meera Nair', 'meera.nair@nitm.edu.in', 'ECE', 'Professor & HOD', 'Ph.D. VLSI Design', 'Low Power VLSI', 17, ['EC301', 'EC302']],
  ['FAC006', 'Prof. Rohan Das', 'rohan.das@nitm.edu.in', 'ECE', 'Assistant Professor', 'M.Tech Communication', 'Embedded IoT', 5, ['EC303', 'EC304']],
  ['FAC007', 'Dr. Suresh Iyer', 'suresh.iyer@nitm.edu.in', 'EEE', 'Professor & HOD', 'Ph.D. Power Systems', 'Smart Grids', 20, ['EE301', 'EE302']],
  ['FAC008', 'Dr. Rajesh Kulkarni', 'rajesh.kulkarni@nitm.edu.in', 'MECH', 'Professor & HOD', 'Ph.D. Thermal Engineering', 'CAD & Robotics', 19, ['ME301', 'ME302']],
  ['FAC009', 'Dr. Lakshmi Prasad', 'lakshmi.prasad@nitm.edu.in', 'CIVIL', 'Professor & HOD', 'Ph.D. Structural Engineering', 'Earthquake Design', 15, ['CE301', 'CE302']],
  ['FAC010', 'Dr. Kavitha Menon', 'kavitha.menon@nitm.edu.in', 'AIML', 'Professor & HOD', 'Ph.D. Machine Learning', 'Deep Learning & NLP', 12, ['AI301', 'AI302']],
  ['FAC011', 'Prof. Imran Sheikh', 'imran.sheikh@nitm.edu.in', 'AIML', 'Assistant Professor', 'M.Tech AI', 'Computer Vision', 5, ['AI303', 'AI304']],
  ['FAC012', 'Dr. Arjun Malhotra', 'arjun.malhotra@nitm.edu.in', 'DS', 'Associate Professor & HOD', 'Ph.D. Statistics', 'Big Data & BI', 13, ['DS301', 'DS302']],
];

const firstNames = ['Aarav', 'Diya', 'Rohan', 'Ishita', 'Kabir', 'Ananya', 'Vihaan', 'Saanvi', 'Arjun', 'Meera', 'Aditya', 'Priya', 'Karan', 'Neha', 'Siddharth', 'Pooja', 'Rahul', 'Sneha', 'Varun', 'Kavya', 'Nikhil', 'Tanvi', 'Harsh', 'Shreya'];
const lastNames = ['Sharma', 'Reddy', 'Patel', 'Nair', 'Verma', 'Iyer', 'Gupta', 'Singh', 'Rao', 'Das', 'Kumar', 'Joshi'];
const bloodGroups = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-'];

async function seedDatabase({ skipConnect = false, disconnectAfter = true } = {}) {
  if (!skipConnect) {
    await connectDB();
  }
  console.log('Clearing existing collections...');
  await Promise.all([
    User, Admin, Department, Course, Faculty, Student, Attendance, Fee, Payment,
    Examination, Result, Timetable, IDCard, Announcement, Notification,
    ContactMessage, AuditLog, Setting, InviteToken,
  ].map((m) => m.deleteMany({})));

  // 1. Settings
  await Setting.create({
    singletonKey: 'GLOBAL',
    placementPercentage: Number(process.env.PLACEMENT_PERCENTAGE || 94),
    attendanceThreshold: 75,
    currentAcademicYear: '2026-2027',
  });

  // 2. Super Admin
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@nitm.edu.in').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const adminProfile = await Admin.create({
    fullName: process.env.SEED_ADMIN_NAME || 'Dr. Haribabu Chelampalem',
    username: 'superadmin',
    email: adminEmail,
    mobile: '9876543210',
    designation: 'Super Administrator',
    isSuperAdmin: true,
    permissions: ['all'],
  });
  const adminUser = await User.create({
    email: adminEmail,
    username: 'superadmin',
    fullName: adminProfile.fullName,
    password: adminPassword,
    role: 'admin',
    refModel: 'Admin',
    profileRef: adminProfile._id,
  });
  adminProfile.user = adminUser._id;
  await adminProfile.save();

  // 3. Departments & Courses
  const departments = await Department.insertMany(
    deptData.map((d) => ({ ...d, description: `Department of ${d.name} at Nexora Institute.` }))
  );
  const deptByCode = Object.fromEntries(departments.map((d) => [d.code, d]));

  const courses = await Course.insertMany(
    departments.map((d) => {
      const m = courseMeta[d.code];
      return {
        code: m.code,
        name: d.name,
        degree: 'B.Tech',
        department: d._id,
        duration: '4 Years',
        eligibility: '10+2 with Physics, Chemistry & Mathematics (min. 60%)',
        description: m.desc,
        totalSeats: m.seats,
        availableSeats: Math.max(8, Math.floor(m.seats * 0.25)),
        semesterFee: m.fee,
        subjects: m.subjects.map(([code, name, semester, credits]) => ({
          code, name, semester, credits, type: 'Theory',
        })),
        highlights: ['Industry-aligned labs', 'Capstone projects', 'Dedicated placement training'],
      };
    })
  );
  const courseByDept = Object.fromEntries(courses.map((c) => [String(c.department), c]));

  // 4. Faculty + Users
  const facultyPassword = process.env.SEED_FACULTY_PASSWORD || 'Faculty@12345';
  const savedFaculty = [];
  for (let i = 0; i < facultySeed.length; i += 1) {
    const [fid, fullName, email, dCode, designation, qualification, specialization, exp, subjects] = facultySeed[i];
    const dept = deptByCode[dCode];
    const metaSubs = courseMeta[dCode].subjects;
    const assignedClasses = subjects.map((code) => {
      const matchSub = metaSubs.find((s) => s[0] === code);
      return {
        department: dept._id,
        year: 2,
        semester: 3,
        section: 'A',
        subjectCode: code,
        subjectName: matchSub ? matchSub[1] : code,
      };
    });

    const fac = await Faculty.create({
      facultyId: fid,
      fullName,
      email,
      mobile: `98${String(10000000 + i * 73513).slice(0, 8)}`,
      department: dept._id,
      designation,
      qualification,
      specialization,
      experienceYears: exp,
      assignedSubjects: subjects,
      assignedClasses,
    });
    const fUser = await User.create({
      email,
      fullName,
      password: facultyPassword,
      role: 'faculty',
      refModel: 'Faculty',
      profileRef: fac._id,
    });
    fac.user = fUser._id;
    await fac.save();
    savedFaculty.push(fac);
  }

  // 5. Students + Users (40 students across all 8 departments, all Year 2 Sem 3 Section A for clean class rosters + rich demo)
  const studentPassword = process.env.SEED_STUDENT_PASSWORD || 'Student@12345';
  const savedStudents = [];
  const verifyBase = (process.env.PUBLIC_VERIFY_BASE_URL || 'http://localhost:5173/verify-id').replace(/\/$/, '');

  for (let i = 0; i < 40; i += 1) {
    const dept = departments[i % departments.length];
    const course = courseByDept[String(dept._id)];
    const fn = i === 0 ? 'Aarav' : firstNames[i % firstNames.length];
    const ln = i === 0 ? 'Sharma' : lastNames[(i * 3) % lastNames.length];
    const n = String(i + 1).padStart(3, '0');
    const roll = i === 0 ? 'CSE25001' : `${dept.code}25${n}`;
    const email = i === 0 ? 'student@nitm.edu.in' : `${fn}.${ln}.${n}@student.nitm.edu.in`.toLowerCase();
    const isFemale = ['Diya', 'Ishita', 'Ananya', 'Saanvi', 'Meera', 'Priya', 'Neha', 'Pooja', 'Sneha', 'Kavya', 'Tanvi', 'Shreya'].includes(fn);

    const st = await Student.create({
      studentId: `STU2026${n}`,
      fullName: `${fn} ${ln}`,
      rollNumber: roll,
      email,
      mobile: `9${String(100000000 + i * 84319)}`,
      gender: isFemale ? 'Female' : 'Male',
      dob: new Date(Date.UTC(2004 + (i % 2), i % 12, (i % 27) + 1)),
      department: dept._id,
      course: course._id,
      year: 2,
      semester: 3,
      section: 'A',
      address: `${12 + i}, Jubilee Enclave, Madhapur, Hyderabad, Telangana 500081`,
      bloodGroup: bloodGroups[i % bloodGroups.length],
      guardianName: `${ln} Family Guardian`,
      guardianMobile: `9${String(200000000 + i * 51237)}`,
      academicYear: '2026-2027',
    });

    const sUser = await User.create({
      email,
      rollNumber: roll,
      fullName: st.fullName,
      password: studentPassword,
      role: 'student',
      refModel: 'Student',
      profileRef: st._id,
    });
    st.user = sUser._id;
    await st.save();
    savedStudents.push(st);

    // ID Card with real QR code
    const token = crypto.randomBytes(24).toString('hex');
    const url = `${verifyBase}/${token}`;
    const qrDataUrl = await QRCode.toDataURL(url, { width: 220, margin: 1, color: { dark: '#0B1B3B', light: '#FFFFFF' } });
    await IDCard.create({
      student: st._id,
      cardNumber: `NITM-ID-${roll}`,
      verificationToken: token,
      academicYear: '2026-2027',
      validFrom: new Date('2025-08-01'),
      validUntil: new Date('2029-06-30'),
      bloodGroup: st.bloodGroup,
      qrPayloadUrl: url,
      qrDataUrl,
      issuedBy: adminUser._id,
    });
  }

  // 6. Attendance sheets (last 10 days for every department's primary subject)
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const attSheets = [];
  for (const dept of departments) {
    const deptStudents = savedStudents.filter((s) => String(s.department) === String(dept._id));
    const fac = savedFaculty.find((f) => String(f.department) === String(dept._id));
    const primarySubs = courseMeta[dept.code].subjects.slice(0, 2);
    for (let d = 0; d < 10; d += 1) {
      const sub = primarySubs[d % primarySubs.length];
      attSheets.push({
        department: dept._id,
        year: 2,
        semester: 3,
        section: 'A',
        subjectCode: sub[0],
        subjectName: sub[1],
        faculty: fac?._id,
        date: new Date(todayUtc - d * 86400000),
        markedBy: fac?.user || adminUser._id,
        records: deptStudents.map((s, si) => ({
          student: s._id,
          status: (si + d + (dept.code === 'CSE' && si === 1 ? 1 : 0)) % 6 === 0 ? 'Absent' : 'Present',
        })),
      });
    }
  }
  await Attendance.insertMany(attSheets);

  // 7. Fees & Payments (INR)
  for (let i = 0; i < savedStudents.length; i += 1) {
    const st = savedStudents[i];
    const course = courseByDept[String(st.department)];
    const tuition = course.semesterFee || 55000;
    const categories = [
      { category: 'Tuition Fees', amount: tuition, description: 'Academic tuition' },
      { category: 'Laboratory Fees', amount: 6500, description: 'Computing & hardware labs' },
      { category: 'Examination Fees', amount: 2500, description: 'End-semester exams' },
      { category: 'Library Fees', amount: 1500, description: 'Digital & central library' },
    ];
    const total = categories.reduce((s, c) => s + c.amount, 0);
    const paid = i % 3 === 0 ? 25000 : i % 3 === 1 ? total : 0;

    const fee = await Fee.create({
      student: st._id,
      department: st.department,
      academicYear: '2026-2027',
      semester: 3,
      categories,
      totalAmount: total,
      paidAmount: paid,
      pendingAmount: total - paid,
      dueDate: new Date(Date.now() + (i % 5 === 0 ? -5 : 25) * 86400000),
    });

    if (paid > 0) {
      await Payment.create({
        receiptNumber: `RCPT-2026-${String(i + 1).padStart(4, '0')}`,
        fee: fee._id,
        student: st._id,
        amount: paid,
        currency: 'INR',
        gateway: 'razorpay_test',
        razorpayOrderId: `order_seed_${String(i + 1).padStart(5, '0')}`,
        razorpayPaymentId: `pay_seed_${String(i + 1).padStart(5, '0')}`,
        transactionId: `TXN2026${String(i + 1).padStart(5, '0')}`,
        paymentMethod: i % 2 === 0 ? 'UPI' : 'Net Banking',
        status: 'Paid',
        verifiedServerSide: true,
        paidAt: new Date(Date.now() - (i % 10) * 86400000),
        recordedBy: adminUser._id,
      });
    }
  }

  // 8. Examinations & Results (for CSE & all departments)
  for (const dept of departments) {
    const subs = courseMeta[dept.code].subjects;
    const exam = await Examination.create({
      title: `Mid-Semester Examination — ${dept.code} Sem 3`,
      examCode: `MID26-${dept.code}-S3`,
      examType: 'Semester',
      department: dept._id,
      year: 2,
      semester: 3,
      academicYear: '2026-2027',
      startDate: new Date(Date.now() - 30 * 86400000),
      endDate: new Date(Date.now() - 22 * 86400000),
      subjects: subs.map(([code, name, , credits]) => ({
        code, name, maxInternal: 30, maxExternal: 70, maxPractical: 0, passMarks: 40, credits,
      })),
      isPublished: true,
      publishedAt: new Date(Date.now() - 10 * 86400000),
      publishedBy: adminUser._id,
      createdBy: adminUser._id,
    });

    const deptStudents = savedStudents.filter((s) => String(s.department) === String(dept._id));
    for (let si = 0; si < deptStudents.length; si += 1) {
      const st = deptStudents[si];
      const marks = subs.map(([code, name, , credits], idx) => ({
        subjectCode: code,
        subjectName: name,
        internalMarks: 22 + ((si + idx * 3) % 8),
        externalMarks: 46 + ((si * 5 + idx * 7) % 23),
        practicalMarks: 0,
        maxTotal: 100,
        passMarks: 40,
        credits,
      }));
      const computed = computeResultSummary(marks);
      await Result.create({
        examination: exam._id,
        student: st._id,
        department: dept._id,
        semester: 3,
        academicYear: '2026-2027',
        ...computed,
        isPublished: true,
        publishedAt: exam.publishedAt,
        uploadedBy: adminUser._id,
      });
    }
  }

  // 9. Conflict-free Timetables (Mon-Sat for CSE & IT & AIML)
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const slotTimes = [['09:30', '10:30'], ['10:45', '11:45'], ['12:00', '13:00'], ['14:00', '15:00']];
  const ttDocs = [];
  for (let di = 0; di < departments.length; di += 1) {
    const dept = departments[di];
    const deptFacs = savedFaculty.filter((f) => String(f.department) === String(dept._id));
    const subs = courseMeta[dept.code].subjects;
    for (let dayIdx = 0; dayIdx < days.length; dayIdx += 1) {
      const sub = subs[(dayIdx + di) % subs.length];
      const fac = deptFacs[dayIdx % deptFacs.length] || savedFaculty[0];
      const [startTime, endTime] = slotTimes[dayIdx % slotTimes.length];
      ttDocs.push({
        department: dept._id,
        year: 2,
        semester: 3,
        section: 'A',
        academicYear: '2026-2027',
        dayOfWeek: days[dayIdx],
        startTime,
        endTime,
        subjectCode: sub[0],
        subjectName: sub[1],
        faculty: fac._id,
        classroom: `${dept.code}-${101 + (dayIdx % 4)}`,
        sessionType: dayIdx === 3 ? 'Lab' : 'Lecture',
        createdBy: adminUser._id,
      });
      // Add second morning slot for CSE so student/faculty timetables look rich
      if (dept.code === 'CSE') {
        const sub2 = subs[(dayIdx + 1) % subs.length];
        const fac2 = deptFacs[(dayIdx + 1) % deptFacs.length] || savedFaculty[1];
        const [st2, et2] = slotTimes[(dayIdx + 2) % slotTimes.length];
        if (st2 !== startTime && String(fac2._id) !== String(fac._id)) {
          ttDocs.push({
            department: dept._id,
            year: 2,
            semester: 3,
            section: 'A',
            academicYear: '2026-2027',
            dayOfWeek: days[dayIdx],
            startTime: st2,
            endTime: et2,
            subjectCode: sub2[0],
            subjectName: sub2[1],
            faculty: fac2._id,
            classroom: `CSE-${201 + (dayIdx % 3)}`,
            sessionType: dayIdx === 4 ? 'Tutorial' : 'Lecture',
            createdBy: adminUser._id,
          });
        }
      }
    }
  }
  await Timetable.insertMany(ttDocs);

  // 10. Announcements & Events
  const inDays = (n) => new Date(Date.now() + n * 86400000);
  await Announcement.insertMany([
    { title: 'Admissions Open for Academic Year 2026-27', message: 'Applications are live for all B.Tech programmes including CSE, AI & ML, and Data Science.', category: 'Academic', priority: 'High', targetAudience: ['All'], isPinned: true, createdBy: adminUser._id },
    { title: 'Semester Fee Payment Window Active', message: 'Students can pay Semester 3 fees online via the Student Portal using Razorpay test/live mode and download instant PDF receipts.', category: 'Fee', priority: 'High', targetAudience: ['Student'], createdBy: adminUser._id },
    { title: 'Mid-Semester Examination Results Published', message: 'Results with SGPA and subject grades are now accessible in the Student Results portal.', category: 'Exam', priority: 'Normal', targetAudience: ['All'], createdBy: adminUser._id },
    { title: 'Nexora TechNova 2026 — National Hackathon', message: '48-hour coding sprint, AI demos, drone showcase, and ₹5 Lakh prize pool.', category: 'Event', priority: 'High', targetAudience: ['All'], eventDate: inDays(14), location: 'Innovation Auditorium', createdBy: adminUser._id },
    { title: 'Annual Campus Placement Drive — Tier-1 Recruiters', message: 'Microsoft, Google, Amazon, TCS Digital, and Infosys pre-placement talks begin next month.', category: 'Event', priority: 'Normal', targetAudience: ['Student'], eventDate: inDays(26), location: 'Placement Block', createdBy: adminUser._id },
    { title: 'Inter-Department Sports Championship', message: 'Register teams for athletics, badminton, cricket, football, and chess.', category: 'Event', priority: 'Low', targetAudience: ['All'], eventDate: inDays(42), location: 'NITM Sports Arena', createdBy: adminUser._id },
  ]);

  // 11. Sample Notifications, Contact Enquiries & Audit Logs
  await Notification.create([
    { recipientUser: savedStudents[0].user, recipientEmail: savedStudents[0].email, recipientRole: 'student', title: 'Welcome to Nexora Institute ERP', message: 'Explore your courses, attendance, results, timetable, and QR student ID card from your dashboard.', type: 'welcome', channel: 'in_app' },
    { recipientUser: savedFaculty[0].user, recipientEmail: savedFaculty[0].email, recipientRole: 'faculty', title: 'Semester 3 Timetable Finalized', message: 'Your assigned lectures and lab slots are live under My Timetable.', type: 'timetable_change', channel: 'in_app' },
  ]);

  await ContactMessage.create([
    { name: 'Priyanka Nair', email: 'priyanka.nair@example.com', phone: '9848012345', subject: 'B.Tech AI & ML Admission Query', message: 'Could you share scholarship eligibility details and hostel availability for the 2026-27 batch?', status: 'New' },
    { name: 'Ramesh Verma', email: 'ramesh.verma@example.com', phone: '9989011223', subject: 'Campus Tour Request', message: 'We would like to visit the CSE and Robotics laboratories this Saturday morning.', status: 'In Progress' },
  ]);

  await AuditLog.create([
    { actor: adminUser._id, actorRole: 'admin', actorEmail: adminEmail, action: 'SYSTEM_SEEDED', resource: 'Database', details: 'Initialized Nexora ERP v2.0 sample dataset' },
  ]);

  console.log('\n======================================================');
  console.log('Nexora Institute Smart College ERP Seed Complete!');
  console.log('------------------------------------------------------');
  console.log(`ADMIN   -> Email: ${adminEmail} | Password: ${adminPassword}`);
  console.log(`FACULTY -> Email: ananya.rao@nitm.edu.in | Password: ${facultyPassword}`);
  console.log(`STUDENT -> Roll/Email: CSE25001 or student@nitm.edu.in | Password: ${studentPassword}`);
  console.log('======================================================\n');
  if (disconnectAfter) {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedDatabase().catch(async (err) => {
    console.error('Seed failed:', err);
    await mongoose.disconnect();
    process.exit(1);
  });
}

module.exports = { seedDatabase };
