import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from './api/axios';
import { clearAuthSession, getAuthUser, setAuthSession } from './utils/auth';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyOtp from './pages/auth/VerifyOtp';
import ForgotPassword from './pages/auth/ForgotPassword';
import ChangePassword from './pages/auth/ChangePassword';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AddClass from './pages/admin/AddClass';
import AddSubject from './pages/admin/AddSubject';
import AddTeacher from './pages/admin/AddTeacher';
import MasterAccess from './pages/admin/MasterAccess';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherAddSubject from './pages/teacher/TeacherAddSubject';
import SubjectQr from './pages/teacher/SubjectQr';
import TeacherViewAttendance from './pages/teacher/TeacherViewAttendance';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import MarkAttendance from './pages/student/MarkAttendence.jsx';
import MarkAttendanceQr from './pages/student/MarkAttendenceQr.jsx';
import StudentViewAttendance from './pages/student/StudentViewAttendence.jsx';
import PendingApproval from './pages/student/PendingApproval.jsx';

function RoleDashboardRedirect({ role, approved }) {
  if (role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
  if (role === 'TEACHER') return <Navigate to="/teacher/dashboard" replace />;
  if (role === 'STUDENT') {
    return <Navigate to={approved ? '/student/dashboard' : '/student/pending'} replace />;
  }
  return <Navigate to="/login" replace />;
}

function ProtectedRoute({ children, allowedRoles = [], requireApprovedStudent = false }) {
  const location = useLocation();
  const [user, setUser] = useState(() => getAuthUser());
  const [status, setStatus] = useState(() => (getAuthUser() ? 'ok' : 'checking'));

  useEffect(() => {
    let active = true;
    const verify = async () => {
      try {
        const res = await api.get('/api/auth/me');
        if (!active) return;
        const fresh = res.data;
        setAuthSession(fresh);
        setUser(fresh);
        setStatus('ok');
      } catch {
        if (!active) return;
        clearAuthSession();
        setUser(null);
        setStatus('unauth');
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [location.pathname]);

  if (status === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Verifying session...
      </div>
    );
  }

  if (status === 'unauth' || !user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <RoleDashboardRedirect role={user.role} approved={user.approved} />;
  }

  if (requireApprovedStudent && user.role === 'STUDENT' && user.approved === false) {
    return <Navigate to="/student/pending" replace />;
  }

  return children;
}

export default function App() {
  return (
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/add-class" element={<ProtectedRoute allowedRoles={['ADMIN']}><AddClass /></ProtectedRoute>} />
          <Route path="/admin/add-subject" element={<ProtectedRoute allowedRoles={['ADMIN']}><AddSubject /></ProtectedRoute>} />
          <Route path="/admin/add-teacher" element={<ProtectedRoute allowedRoles={['ADMIN']}><AddTeacher /></ProtectedRoute>} />
          <Route path="/admin/master-access" element={<ProtectedRoute allowedRoles={['ADMIN']}><MasterAccess /></ProtectedRoute>} />

          {/* Teacher */}
          <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/teacher/add-subject" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherAddSubject /></ProtectedRoute>} />
          <Route path="/teacher/subjects/:id/qr" element={<ProtectedRoute allowedRoles={['TEACHER']}><SubjectQr /></ProtectedRoute>} />
          <Route path="/teacher/view-attendance/:id" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherViewAttendance /></ProtectedRoute>} />

          {/* Student */}
          <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['STUDENT']} requireApprovedStudent><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/mark-attendance" element={<ProtectedRoute allowedRoles={['STUDENT']} requireApprovedStudent><MarkAttendance /></ProtectedRoute>} />
          <Route path="/student/mark-attendance-qr" element={<ProtectedRoute allowedRoles={['STUDENT']} requireApprovedStudent><MarkAttendanceQr /></ProtectedRoute>} />
          <Route path="/student/view-attendance" element={<ProtectedRoute allowedRoles={['STUDENT']} requireApprovedStudent><StudentViewAttendance /></ProtectedRoute>} />
          <Route path="/student/pending" element={<ProtectedRoute allowedRoles={['STUDENT']}><PendingApproval /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
  );
}