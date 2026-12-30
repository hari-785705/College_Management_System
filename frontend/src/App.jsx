import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import {
  FiHome, FiUsers, FiUserCheck, FiBookOpen, FiLayers, FiCheckSquare,
  FiCreditCard, FiAward, FiCalendar, FiBell, FiMail, FiFileText,
  FiSettings, FiMessageSquare, FiUser, FiBook, FiUpload, FiCode,
} from 'react-icons/fi';

import { useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public & Auth
import HomePage from './pages/Home/HomePage';
import AboutPage from './pages/About/AboutPage';
import CoursesPage from './pages/Courses/CoursesPage';
import PublicStudentsPage from './pages/Students/PublicStudentsPage';
import PublicFacultyPage from './pages/Faculty/PublicFacultyPage';
import PublicAttendancePage from './pages/Attendance/PublicAttendancePage';
import ContactPage from './pages/Contact/ContactPage';
import LoginPage from './pages/Auth/LoginPage';
import AdminRegisterPage from './pages/Auth/AdminRegisterPage';
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/Auth/ResetPasswordPage';
import VerifyIdCardPage from './pages/IDCards/VerifyIdCardPage';
import CodingLabPage from './pages/Compiler/CodingLabPage';

// Admin & Shared ERP
import AdminDashboardHome from './pages/Admin/AdminDashboardHome';
import ManageStudentsPage from './pages/Students/ManageStudentsPage';
import ManageFacultyPage from './pages/Faculty/ManageFacultyPage';
import ManageCoursesPage from './pages/Courses/ManageCoursesPage';
import ManageDepartmentsPage from './pages/Admin/ManageDepartmentsPage';
import ManageAttendancePage from './pages/Attendance/ManageAttendancePage';
import ManageFeesPage from './pages/Fees/ManageFeesPage';
import ManageExamsResultsPage from './pages/Results/ManageExamsResultsPage';
import ManageTimetablePage from './pages/Timetable/ManageTimetablePage';
import ManageIdCardsPage from './pages/IDCards/ManageIdCardsPage';
import AnnouncementsPage from './pages/Notifications/AnnouncementsPage';
import NotificationsPage from './pages/Notifications/NotificationsPage';
import ReportsPage from './pages/Reports/ReportsPage';
import ContactEnquiriesPage from './pages/Admin/ContactEnquiriesPage';
import AdminSettingsPage from './pages/Admin/AdminSettingsPage';

// Faculty
import FacultyDashboardHome from './pages/FacultyDashboard/FacultyDashboardHome';
import FacultyProfilePage from './pages/FacultyDashboard/FacultyProfilePage';
import FacultyClassesStudentsPage from './pages/FacultyDashboard/FacultyClassesStudentsPage';

// Student
import StudentDashboardHome from './pages/StudentDashboard/StudentDashboardHome';
import StudentProfilePage from './pages/StudentDashboard/StudentProfilePage';
import StudentCoursesPage from './pages/StudentDashboard/StudentCoursesPage';
import StudentAttendancePage from './pages/StudentDashboard/StudentAttendancePage';
import StudentResultsPage from './pages/StudentDashboard/StudentResultsPage';
import StudentFeesPage from './pages/StudentDashboard/StudentFeesPage';
import StudentIdCardPage from './pages/StudentDashboard/StudentIdCardPage';

function AdminPortal() {
  const { unreadCount } = useAuth();
  const menu = [
    { to: '/admin', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/admin/students', label: 'Manage Students', icon: FiUsers },
    { to: '/admin/faculty', label: 'Manage Faculty', icon: FiUserCheck },
    { to: '/admin/courses', label: 'Manage Courses', icon: FiBookOpen },
    { to: '/admin/departments', label: 'Manage Departments', icon: FiLayers },
    { to: '/admin/attendance', label: 'Manage Attendance', icon: FiCheckSquare },
    { to: '/admin/fees', label: 'Manage Fees', icon: FiCreditCard },
    { to: '/admin/results', label: 'Examination Results', icon: FiAward },
    { to: '/admin/timetable', label: 'Timetable', icon: FiCalendar },
    { to: '/admin/id-cards', label: 'ID Cards', icon: FiCreditCard },
    { to: '/admin/announcements', label: 'Announcements', icon: FiBell },
    { to: '/admin/notifications', label: 'Email Notifications', icon: FiMail, badge: unreadCount },
    { to: '/admin/reports', label: 'Reports', icon: FiFileText },
    { to: '/admin/compiler', label: 'Coding Lab', icon: FiCode },
    { to: '/admin/enquiries', label: 'Contact Enquiries', icon: FiMessageSquare },
    { to: '/admin/settings', label: 'Settings', icon: FiSettings },
  ];
  return <DashboardLayout title="Admin Control Center" roleLabel="Administrator ERP" menuItems={menu} accent="from-brand-blue to-brand-purple" />;
}

function FacultyPortal() {
  const { unreadCount } = useAuth();
  const menu = [
    { to: '/faculty', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/faculty/profile', label: 'My Profile', icon: FiUser },
    { to: '/faculty/subjects', label: 'My Subjects', icon: FiBook },
    { to: '/faculty/classes', label: 'Assigned Classes', icon: FiLayers },
    { to: '/faculty/students', label: 'Student Details', icon: FiUsers },
    { to: '/faculty/attendance', label: 'Mark Attendance', icon: FiCheckSquare },
    { to: '/faculty/marks', label: 'Upload Marks', icon: FiUpload },
    { to: '/faculty/timetable', label: 'Timetable', icon: FiCalendar },
    { to: '/faculty/compiler', label: 'Coding Lab', icon: FiCode },
    { to: '/faculty/announcements', label: 'Announcements', icon: FiBell },
    { to: '/faculty/notifications', label: 'Notifications', icon: FiMail, badge: unreadCount },
  ];
  return <DashboardLayout title="Faculty Academic Portal" roleLabel="Faculty Portal" menuItems={menu} accent="from-brand-purple to-indigo-600" />;
}

function StudentPortal() {
  const { unreadCount } = useAuth();
  const menu = [
    { to: '/student', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/student/profile', label: 'My Profile', icon: FiUser },
    { to: '/student/courses', label: 'My Courses', icon: FiBookOpen },
    { to: '/student/attendance', label: 'My Attendance', icon: FiCheckSquare },
    { to: '/student/results', label: 'Examination Results', icon: FiAward },
    { to: '/student/fees', label: 'Fee Payments', icon: FiCreditCard },
    { to: '/student/timetable', label: 'My Timetable', icon: FiCalendar },
    { to: '/student/id-card', label: 'Student ID Card', icon: FiCreditCard },
    { to: '/student/compiler', label: 'Coding Lab', icon: FiCode },
    { to: '/student/announcements', label: 'Announcements', icon: FiBell },
    { to: '/student/notifications', label: 'Notifications', icon: FiMail, badge: unreadCount },
  ];
  return <DashboardLayout title="Student Campus Portal" roleLabel="Student Portal" menuItems={menu} accent="from-sky-500 to-brand-blue" />;
}

export default function App() {
  return (
    <Routes>
      {/* Public QR Verification (Standalone) */}
      <Route path="/verify-id/:token" element={<VerifyIdCardPage />} />

      {/* Public Website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/students" element={<PublicStudentsPage />} />
        <Route path="/faculty-directory" element={<PublicFacultyPage />} />
        <Route path="/attendance" element={<PublicAttendancePage />} />
        <Route path="/compiler" element={<CodingLabPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin-register" element={<AdminRegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      </Route>

      {/* Admin Dashboard */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminPortal /></ProtectedRoute>}>
        <Route index element={<AdminDashboardHome />} />
        <Route path="students" element={<ManageStudentsPage />} />
        <Route path="faculty" element={<ManageFacultyPage />} />
        <Route path="courses" element={<ManageCoursesPage />} />
        <Route path="departments" element={<ManageDepartmentsPage />} />
        <Route path="attendance" element={<ManageAttendancePage />} />
        <Route path="fees" element={<ManageFeesPage />} />
        <Route path="results" element={<ManageExamsResultsPage />} />
        <Route path="timetable" element={<ManageTimetablePage />} />
        <Route path="id-cards" element={<ManageIdCardsPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="compiler" element={<CodingLabPage embedded />} />
        <Route path="enquiries" element={<ContactEnquiriesPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Faculty Dashboard */}
      <Route path="/faculty" element={<ProtectedRoute allowedRoles={['faculty']}><FacultyPortal /></ProtectedRoute>}>
        <Route index element={<FacultyDashboardHome />} />
        <Route path="profile" element={<FacultyProfilePage />} />
        <Route path="subjects" element={<FacultyClassesStudentsPage mode="subjects" />} />
        <Route path="classes" element={<FacultyClassesStudentsPage mode="classes" />} />
        <Route path="students" element={<FacultyClassesStudentsPage mode="students" />} />
        <Route path="attendance" element={<ManageAttendancePage />} />
        <Route path="marks" element={<ManageExamsResultsPage />} />
        <Route path="timetable" element={<ManageTimetablePage />} />
        <Route path="compiler" element={<CodingLabPage embedded />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      {/* Student Dashboard */}
      <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentPortal /></ProtectedRoute>}>
        <Route index element={<StudentDashboardHome />} />
        <Route path="profile" element={<StudentProfilePage />} />
        <Route path="courses" element={<StudentCoursesPage />} />
        <Route path="attendance" element={<StudentAttendancePage />} />
        <Route path="results" element={<StudentResultsPage />} />
        <Route path="fees" element={<StudentFeesPage />} />
        <Route path="timetable" element={<ManageTimetablePage />} />
        <Route path="id-card" element={<StudentIdCardPage />} />
        <Route path="compiler" element={<CodingLabPage embedded />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
