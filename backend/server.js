require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');
const { uploadDir } = require('./middleware/upload');

if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set. Copy .env.example to .env and configure it.');
  process.exit(1);
}

const app = express();
// Required behind Render / Railway / Nginx reverse proxies so express-rate-limit works accurately
app.set('trust proxy', 1);

const parseAllowedOrigins = () => {
  const raw = process.env.CLIENT_URL || 'http://localhost:5173,https://hari-785705.github.io';
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((entry) => {
      try {
        return new URL(entry).origin;
      } catch {
        return entry.replace(/\/+$/, '');
      }
    });
};

const allowedOrigins = parseAllowedOrigins();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cookieParser());
app.use(mongoSanitize());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Serve uploaded profile photos & generated reports safely
app.use('/uploads', express.static(uploadDir));
const reportsDir = path.join(__dirname, 'reports');
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true });
}
app.use('/reports', express.static(reportsDir));

app.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'Nexora Institute Smart College ERP API',
    version: '2.0.0',
    health: '/api/health',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Nexora Institute Smart College ERP API is running',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Mount REST API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/faculty', require('./routes/facultyRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/fees', require('./routes/feeRoutes'));
app.use('/api/exams', require('./routes/examRoutes'));
app.use('/api/timetable', require('./routes/timetableRoutes'));
app.use('/api/id-cards', require('./routes/idCardRoutes'));
app.use('/api/announcements', require('./routes/announcementRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/compiler', require('./routes/compilerRoutes'));

// Optional unified production app mode: serve built frontend/dist from Express
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (String(process.env.SERVE_FRONTEND || '').toLowerCase() === 'true' && fs.existsSync(path.join(frontendDist, 'index.html'))) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/') || req.path.startsWith('/reports/')) {
      return next();
    }
    return res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  // Optional one-time bootstrap for cloud hosts without interactive shell (e.g. Render free tier)
  if (String(process.env.AUTO_SEED_IF_EMPTY || '').toLowerCase() === 'true') {
    const User = require('./models/User');
    const Admin = require('./models/Admin');
    const [uCount, aCount] = await Promise.all([User.countDocuments(), Admin.countDocuments()]);
    if (uCount === 0 && aCount === 0) {
      console.log('Empty database detected with AUTO_SEED_IF_EMPTY=true — seeding sample data...');
      const { seedDatabase } = require('./config/seed');
      await seedDatabase({ skipConnect: true, disconnectAfter: false });
    }
  }

  app.listen(PORT, () => console.log(`Smart College ERP Server running on http://localhost:${PORT}`));
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
}

module.exports = app;
