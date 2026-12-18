import { useState, useEffect, useRef, useMemo } from 'react';
import {
  LayoutDashboard,
  UserPlus,
  BookOpen,
  School,
  ShieldAlert,
  Key,
  Menu,
  X,
  Search,
  Eye,
  Edit,
  Trash2,
  Calendar,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Send,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import Chart from 'chart.js/auto';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const validateFullName = (val) => {
  const trimmed = (val || '').trim();
  const words = trimmed.split(/\s+/);

  return (
    trimmed.length >= 3 &&
    trimmed.length <= 50 &&
    /^[a-zA-Z\s]+$/.test(trimmed) &&
    words.length >= 2 &&
    words.every((w) => w.length > 0)
  );
};

function Modal({ open, onClose, title, variant = 'indigo', children }) {
  if (!open) return null;

  const headerBg =
    variant === 'danger'
      ? 'bg-gradient-to-r from-rose-600 to-red-600'
      : 'bg-gradient-to-r from-indigo-600 to-violet-600';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className={`${headerBg} px-6 py-4 text-white flex items-center justify-between`}>
          <h3 className="font-semibold text-base">{title}</h3>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function AnalyticsPanel({
  teacherCount,
  approvedCount,
  pendingCount,
  classCount,
  subjectCount,
}) {
  const distRef = useRef(null);
  const overviewRef = useRef(null);
  const statusRef = useRef(null);

  useEffect(() => {
    const charts = [];

    if (distRef.current) {
      charts.push(
        new Chart(distRef.current, {
          type: 'doughnut',
          data: {
            labels: ['Teachers', 'Approved Students', 'Pending Students'],
            datasets: [{
              data: [teacherCount, approvedCount, pendingCount],
              backgroundColor: ['#6366f1', '#10b981', '#f59e0b'],
              borderWidth: 0,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom' },
            },
            cutout: '62%',
          },
        })
      );
    }

    if (overviewRef.current) {
      charts.push(
        new Chart(overviewRef.current, {
          type: 'bar',
          data: {
            labels: ['Teachers', 'Students', 'Classes', 'Subjects'],
            datasets: [{
              label: 'Count',
              data: [
                teacherCount,
                approvedCount + pendingCount,
                classCount,
                subjectCount,
              ],
              backgroundColor: [
                '#6366f1',
                '#8b5cf6',
                '#0ea5e9',
                '#10b981',
              ],
              borderRadius: 8,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: { stepSize: 1 },
              },
              x: {
                grid: { display: false },
              },
            },
          },
        })
      );
    }

    if (statusRef.current) {
      charts.push(
        new Chart(statusRef.current, {
          type: 'pie',
          data: {
            labels: ['Approved', 'Pending'],
            datasets: [{
              data: [approvedCount, pendingCount],
              backgroundColor: ['#10b981', '#f59e0b'],
              borderWidth: 0,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom' },
            },
          },
        })
      );
    }

    return () => charts.forEach((chart) => chart.destroy());
  }, [
    teacherCount,
    approvedCount,
    pendingCount,
    classCount,
    subjectCount,
  ]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">
          User Distribution
        </h3>
        <div className="h-64">
          <canvas ref={distRef} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">
          System Overview
        </h3>
        <div className="h-64">
          <canvas ref={overviewRef} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">
          Student Approval Status
        </h3>
        <div className="h-64">
          <canvas ref={statusRef} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">
          Quick Summary
        </h3>

        <div className="grid grid-cols-2 gap-4 flex-1">
          {[
            {
              label: 'Teachers',
              value: teacherCount,
              bg: 'from-indigo-500 to-violet-600',
            },
            {
              label: 'Total Students',
              value: approvedCount + pendingCount,
              bg: 'from-fuchsia-500 to-rose-500',
            },
            {
              label: 'Classes',
              value: classCount,
              bg: 'from-sky-500 to-cyan-500',
            },
            {
              label: 'Subjects',
              value: subjectCount,
              bg: 'from-emerald-500 to-teal-500',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-xl bg-gradient-to-br ${stat.bg} p-5 text-white flex flex-col justify-center items-center shadow-sm`}
            >
              <div className="text-3xl font-bold">{stat.value}</div>
              <div className="text-xs font-medium text-white/90 mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('teachers');
  const [loading, setLoading] = useState(true);

  const [teachers, setTeachers] = useState([]);
  const [approvedStudents, setApprovedStudents] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [subjectAssignments, setSubjectAssignments] = useState([]);

  // New Subject Assignment state
  const [assignForm, setAssignForm] = useState({ subjectId: '', teacherId: '', classId: '', division: 'A' });

  // Attendance Filter & Logs state
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attFilter, setAttFilter] = useState({ classId: '', division: '', subjectId: '', date: '' });

  // Class History Modal
  const [historyModal, setHistoryModal] = useState(null);

  // Parent Monthly Reports Preview & Notification Status
  const [reportPreview, setReportPreview] = useState([]);
  const [notificationStatuses, setNotificationStatuses] = useState([]);
  const [reportPreviewLoading, setReportPreviewLoading] = useState(false);

  // AI Security Anomalies, Risk & Gemini Assistant
  const [anomalies, setAnomalies] = useState([]);
  const [atRiskStudents, setAtRiskStudents] = useState([]);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState(null);
  const [aiAsking, setAiAsking] = useState(false);

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Filters
  const [teacherSearch, setTeacherSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStatus, setStudentStatus] = useState('');
  const [classSearch, setClassSearch] = useState('');
  const [subjectSearch, setSubjectSearch] = useState('');

  // Modals
  const [modalState, setModalState] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [editNameError, setEditNameError] = useState('');
  const [reportModal, setReportModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const [classModal, setClassModal] = useState(null);
  const [selectedClassId, setSelectedClassId] = useState('');

  const [selectedDivision, setSelectedDivision] = useState('');
  const [showClassConfirmation, setShowClassConfirmation] = useState(false);


  const [classStartDate, setClassStartDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  const now = new Date();

  const [reportMonth, setReportMonth] = useState(now.getMonth() + 1);
  const [reportYear, setReportYear] = useState(now.getFullYear());

  // Fetch dashboard data
  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const res = await api.get('/api/admin/dashboard');

      setTeachers(res.data?.teachers || []);

      setApprovedStudents(
        (res.data?.students || []).map((student) => ({
          ...student,
          status: 'approved',
        }))
      );

      setPendingStudents(
        (res.data?.pendingStudents || []).map((student) => ({
          ...student,
          status: 'pending',
        }))
      );

      setClasses(res.data?.classes || []);
      setSubjects(res.data?.subjects || []);
      setSubjectAssignments(res.data?.subjectAssignments || []);
      setAnomalies(res.data?.anomalies || []);
      setAtRiskStudents(res.data?.atRiskStudents || []);
      setGeminiConfigured(Boolean(res.data?.geminiConfigured));
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
        'Failed to load admin dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const allStudents = useMemo(
    () => [...approvedStudents, ...pendingStudents],
    [approvedStudents, pendingStudents]
  );

  const filteredTeachers = useMemo(() => {
    const q = teacherSearch.trim().toLowerCase();

    return !q
      ? teachers
      : teachers.filter((teacher) =>
          `${teacher.id} ${teacher.fullName} ${teacher.username} ${teacher.email}`
            .toLowerCase()
            .includes(q)
        );
  }, [teachers, teacherSearch]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();

    return allStudents.filter((student) => {
      const matchText =
        !q ||
        `${student.id} ${student.fullName} ${student.username} ${student.email}`
          .toLowerCase()
          .includes(q);

      const matchStatus =
        !studentStatus || student.status === studentStatus;

      return matchText && matchStatus;
    });
  }, [allStudents, studentSearch, studentStatus]);

  const filteredClasses = useMemo(() => {
    const q = classSearch.trim().toLowerCase();

    return !q
      ? classes
      : classes.filter((item) =>
          `${item.id} ${item.className} ${item.classCode} ${item.description || ''}`
            .toLowerCase()
            .includes(q)
        );
  }, [classes, classSearch]);

  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();

    return !q
      ? subjects
      : subjects.filter((item) =>
          `${item.id} ${item.subjectName} ${item.subjectCode} ${item.description || ''}`
            .toLowerCase()
            .includes(q)
        );
  }, [subjects, subjectSearch]);

  const openEdit = (entity, item) => {
    setEditValues({
      ...item,
      description: item.description || '',
    });

    setEditNameError('');
    setModalState({ mode: 'edit', entity, item });
  };

  // Update teacher, student, class or subject
  const handleEditSubmit = async (e) => {
    e.preventDefault();

    if (
      (modalState.entity === 'teacher' ||
        modalState.entity === 'student') &&
      !validateFullName(editValues.fullName)
    ) {
      setEditNameError(
        'Full name must be letters only, at least 2 words, max 50 characters (e.g. John Smith).'
      );
      return;
    }

    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await api.post(
        `/api/admin/update-${modalState.entity}`,
        editValues
      );

      setSuccessMsg(
        res.data?.message ||
        `${modalState.entity} updated successfully.`
      );

      setModalState(null);
      await fetchDashboard();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
        `Failed to update ${modalState.entity}.`
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete teacher, student, class or subject
  const handleDeleteSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await api.post(
        `/api/admin/delete-${modalState.entity}`,
        { id: modalState.item.id }
      );

      setSuccessMsg(
        res.data?.message ||
        `${modalState.entity} deleted successfully.`
      );

      setModalState(null);
      await fetchDashboard();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
        `Failed to delete ${modalState.entity}.`
      );
    } finally {
      setSaving(false);
    }
  };

  // Send monthly or overall reports
  const handleSendReport = async (e, type) => {
    e.preventDefault();

    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const url =
        type === 'monthly'
          ? '/api/admin/send-monthly-report'
          : '/api/admin/send-overall-report';

      const payload =
        type === 'monthly'
          ? {
              month: Number(reportMonth),
              year: Number(reportYear),
            }
          : {};

      const res = await api.post(url, payload);

      setSuccessMsg(
        res.data?.message || 'Reports sent successfully!'
      );

      setReportModal(null);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
        'Failed to send attendance reports.'
      );
    } finally {
      setSaving(false);
    }
  };

// Validate class and division, then ask for confirmation
const handleAssignClass = (e) => {
  e.preventDefault();

  if (
    !classModal ||
    !selectedClassId ||
    !selectedDivision ||
    !classStartDate
  ) {
    setErrorMsg('Please select a class, division, and start date.');
    return;
  }

  setErrorMsg('');
  setSuccessMsg('');
  setShowClassConfirmation(true);
};

// Save class and division after Admin confirmation
const confirmAssignClass = async () => {
  if (
    !classModal ||
    !selectedClassId ||
    !selectedDivision ||
    !classStartDate
  ) {
    setErrorMsg('Please select a class, division, and start date.');
    return;
  }

  setSaving(true);
  setErrorMsg('');
  setSuccessMsg('');

  try {
    const res = await api.post(
      '/api/admin/assign-student-class',
      {
        studentId: classModal.id,
        classId: selectedClassId,
        assignedDivision: selectedDivision,
        startDate: classStartDate,
      }
    );

    setSuccessMsg(
      res.data?.message ||
      'Student class and division assigned successfully.'
    );

    setClassModal(null);
    setSelectedClassId('');
    setSelectedDivision('');
    setShowClassConfirmation(false);

    await fetchDashboard();
  } catch (err) {
    setErrorMsg(
      err.response?.data?.error ||
      'Failed to assign student class and division.'
    );
  } finally {
    setSaving(false);
  }
};

  // Admin-only student approval
  const handleApproveStudent = async (student) => {
if (!student.classId || !student.assignedDivision) {
  setErrorMsg('Please assign a class and division before approving this student.');
  return;
}

    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await api.post(
        '/api/admin/master-access/approve',
        {
          id: student.id,
        }
      );

      setSuccessMsg(
        res.data?.message || 'Student approved successfully.'
      );

      await fetchDashboard();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
        'Failed to approve student.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRejectStudent = async (student) => {
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await api.post(`/api/admin/students/${student.id}/reject`);
      setSuccessMsg(res.data?.message || 'Student access rejected/revoked.');
      await fetchDashboard();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to reject student.');
    } finally {
      setSaving(false);
    }
  };

  const handleViewClassHistory = async (student) => {
    try {
      setErrorMsg('');
      const res = await api.get(`/api/admin/students/${student.id}/class-history`);
      setHistoryModal(res.data);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to load class history.');
    }
  };

  const handleAssignSubjectTeacher = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await api.post('/api/admin/assign-subject', assignForm);
      setSuccessMsg(res.data?.message || 'Subject assigned successfully!');
      setAssignForm((prev) => ({ ...prev, subjectId: '', division: 'A' }));
      await fetchDashboard();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to assign subject.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAssignment = async (id) => {
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await api.delete(`/api/admin/subject-assignments/${id}`);
      setSuccessMsg(res.data?.message || 'Assignment removed.');
      await fetchDashboard();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to delete assignment.');
    } finally {
      setSaving(false);
    }
  };

  const fetchAttendanceLogs = async (overrideFilter = attFilter) => {
    setAttendanceLoading(true);
    setErrorMsg('');
    try {
      const params = {};
      if (overrideFilter.classId) params.classId = overrideFilter.classId;
      if (overrideFilter.division) params.division = overrideFilter.division.trim().toUpperCase();
      if (overrideFilter.subjectId) params.subjectId = overrideFilter.subjectId;
      if (overrideFilter.date) params.date = overrideFilter.date;
      const res = await api.get('/api/admin/attendance', { params });
      setAttendanceLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to load attendance logs.');
    } finally {
      setAttendanceLoading(false);
    }
  };

  const fetchMonthlyPreviewAndStatus = async () => {
    setReportPreviewLoading(true);
    setErrorMsg('');
    try {
      const params = { month: Number(reportMonth), year: Number(reportYear) };
      const [prevRes, statRes] = await Promise.all([
        api.get('/api/admin/monthly-reports/preview', { params }),
        api.get('/api/admin/monthly-reports/status', { params }),
      ]);
      setReportPreview(prevRes.data?.reports || []);
      setNotificationStatuses(Array.isArray(statRes.data) ? statRes.data : []);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to load monthly report preview.');
    } finally {
      setReportPreviewLoading(false);
    }
  };

  const handleAskAi = async (e) => {
    if (e) e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiAsking(true);
    setErrorMsg('');
    try {
      const res = await api.post('/api/admin/ai-assistant', { question: aiQuestion.trim() });
      setAiAnswer(res.data);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'AI Assistant request failed.');
    } finally {
      setAiAsking(false);
    }
  };

  const navItems = [
    {
      label: 'Dashboard',
      to: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Add Teacher',
      to: '/admin/add-teacher',
      icon: UserPlus,
    },
    {
      label: 'Add Subject',
      to: '/admin/add-subject',
      icon: BookOpen,
    },
    {
      label: 'Add Class',
      to: '/admin/add-class',
      icon: School,
    },
    {
      label: 'Master Access',
      to: '/admin/master-access',
      icon: ShieldAlert,
    },
  ];

  const accountItems = [
    {
      label: 'Change Password',
      to: '/change-password',
      icon: Key,
    },
  ];

  const tabs = [
    { id: 'teachers', label: 'Teachers', count: teachers.length },
    { id: 'students', label: 'Students', count: allStudents.length },
    { id: 'classes', label: 'Classes', count: classes.length },
    { id: 'subjects', label: 'Subjects', count: subjects.length },
    { id: 'assignments', label: 'Assignments', count: subjectAssignments.length },
    { id: 'attendance', label: 'Attendance', count: null },
    { id: 'parent-reports', label: 'Parent Reports', count: null },
    { id: 'ai-insights', label: 'AI Insights', count: anomalies.length + atRiskStudents.length },
    { id: 'analytics', label: 'Analytics', count: null },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        title="Admin Panel"
        navItems={navItems}
        accountItems={accountItems}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-6 h-6" />
            </button>

            <span className="font-bold text-slate-900">
              Admin Dashboard
            </span>
          </div>

          <button
            type="button"
            onClick={() => setReportModal('monthly')}
            className="text-xs font-semibold text-indigo-600"
          >
            Reports
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Dashboard
              </h1>

              <p className="text-sm text-slate-500 mt-1">
                Manage teachers, students, classes, subjects, and attendance reports.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setReportModal('monthly')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-sm hover:from-indigo-700 hover:to-violet-700 transition"
              >
                <Calendar className="w-4 h-4" />
                <span>Monthly Report</span>
              </button>

              <button
                type="button"
                onClick={() => setReportModal('overall')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-200 bg-white text-indigo-700 text-sm font-semibold hover:bg-indigo-50 transition shadow-sm"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Overall Report</span>
              </button>
            </div>
          </div>

          {/* Success message */}
          {successMsg && (
            <div className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />

              <div className="flex-1 font-medium">
                {successMsg}
              </div>

              <button
                type="button"
                onClick={() => setSuccessMsg('')}
                className="text-emerald-500 hover:text-emerald-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Error message */}
          {errorMsg && (
            <div className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />

              <div className="flex-1 font-medium">
                {errorMsg}
              </div>

              <button
                type="button"
                onClick={() => setErrorMsg('')}
                className="text-rose-500 hover:text-rose-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Teachers', value: teachers.length },
              {
                label: 'Students',
                value: allStudents.length,
                sub: `${pendingStudents.length} pending`,
              },
              { label: 'Classes', value: classes.length },
              { label: 'Subjects', value: subjects.length },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </div>

                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-900">
                    {loading ? '—' : kpi.value}
                  </span>

                  {kpi.sub && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-violet-600 bg-violet-50">
                      {kpi.sub}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 mb-5 border-b border-slate-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>

                {tab.count !== null && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Teachers Tab */}
          {activeTab === 'teachers' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

                  <input
                    type="text"
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                    placeholder="Search teachers by name, username, or email..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {teacherSearch && (
                  <button
                    type="button"
                    onClick={() => setTeacherSearch('')}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">ID</th>
                      <th className="px-5 py-3.5">Name</th>
                      <th className="px-5 py-3.5">Username</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredTeachers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                          No teachers found.
                        </td>
                      </tr>
                    ) : (
                      filteredTeachers.map((teacher) => (
                        <tr
                          key={teacher.id}
                          className="hover:bg-slate-50/80 transition"
                        >
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                            {teacher.id}
                          </td>

                          <td className="px-5 py-3.5 font-semibold text-slate-900">
                            {teacher.fullName}
                          </td>

                          <td className="px-5 py-3.5 text-slate-600">
                            {teacher.username}
                          </td>

                          <td className="px-5 py-3.5 text-slate-600">
                            {teacher.email}
                          </td>

                          <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1">
                            <button
                              type="button"
                              onClick={() =>
                                setModalState({
                                  mode: 'view',
                                  entity: 'teacher',
                                  item: teacher,
                                })
                              }
                              className="p-2 rounded-lg text-sky-600 hover:bg-sky-50"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEdit('teacher', teacher)}
                              className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setModalState({
                                  mode: 'delete',
                                  entity: 'teacher',
                                  item: teacher,
                                })
                              }
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Students Tab */}
          {activeTab === 'students' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search students by name, username, or email..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <select
                  value={studentStatus}
                  onChange={(e) => setStudentStatus(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm"
                >
                  <option value="">All Status</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">ZPRN</th>
                      <th className="px-5 py-3.5">Name</th>
                      <th className="px-5 py-3.5">Username</th>
                      <th className="px-5 py-3.5">Class &amp; Division</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                          No students found.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student) => (
                        <tr
                          key={`${student.status}-${student.id}`}
                          className="hover:bg-slate-50/80 transition"
                        >
                          <td className="px-5 py-3.5 font-mono text-xs font-semibold text-indigo-700">
                            {student.zprn || 'N/A'}
                          </td>

                          <td className="px-5 py-3.5 font-semibold text-slate-900">
                            {student.fullName}
                          </td>

                          <td className="px-5 py-3.5 text-slate-600">
                            {student.username}
                          </td>

                          <td className="px-5 py-3.5 text-slate-700">
                            {student.className ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 text-xs font-semibold">
                                {student.className} ({student.classCode}) — Div {student.assignedDivision || '?'}
                              </span>
                            ) : (
                              <span className="text-xs text-amber-600 font-medium">Unassigned</span>
                            )}
                          </td>

                          <td className="px-5 py-3.5 text-slate-600">
                            {student.email}
                          </td>

                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                student.status === 'approved'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              {student.status === 'approved'
                                ? 'Approved'
                                : 'Pending'}
                            </span>
                          </td>

                          <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1">
                            {/* Admin assigns or changes class */}
                            <button
                              type="button"
                              onClick={() => {
                                setClassModal(student);
                                setSelectedClassId(student.classId || '');
                                setSelectedDivision(student.assignedDivision || '');
                                setShowClassConfirmation(false);
                                setClassStartDate(
                                  new Date().toISOString().split('T')[0]
                                );
                              }}
                              title="Assign or Change Class"
                              className="px-3 py-2 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                            >
                              {student.classId
                                ? 'Change Class'
                                : 'Assign Class'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleViewClassHistory(student)}
                              title="View Class Assignment History"
                              className="px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                            >
                              History
                            </button>

                            {/* Approve pending students */}
                            {student.status === 'pending' ? (
                              <button
                                type="button"
                                onClick={() => handleApproveStudent(student)}
                                disabled={saving || !student.classId || !student.assignedDivision}
                                title={
                                  !student.classId || !student.assignedDivision
                                    ? 'Assign a class and division before approval'
                                    : 'Approve student'
                                }
                                className="px-3 py-2 rounded-lg text-xs font-semibold text-emerald-600 hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                {saving ? 'Processing...' : 'Approve'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleRejectStudent(student)}
                                disabled={saving}
                                title="Revoke student access"
                                className="px-2.5 py-2 rounded-lg text-xs font-semibold text-amber-600 hover:bg-amber-50 disabled:opacity-40"
                              >
                                Revoke
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                setModalState({
                                  mode: 'view',
                                  entity: 'student',
                                  item: student,
                                })
                              }
                              className="p-2 rounded-lg text-sky-600 hover:bg-sky-50"
                              title="View Student"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEdit('student', student)}
                              className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"
                              title="Edit Student"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setModalState({
                                  mode: 'delete',
                                  entity: 'student',
                                  item: student,
                                })
                              }
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                              title="Delete Student"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Classes Tab */}
          {activeTab === 'classes' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

                  <input
                    type="text"
                    value={classSearch}
                    onChange={(e) => setClassSearch(e.target.value)}
                    placeholder="Search classes by name or code..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">ID</th>
                      <th className="px-5 py-3.5">Class Name</th>
                      <th className="px-5 py-3.5">Class Code</th>
                      <th className="px-5 py-3.5">Description</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredClasses.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                          No classes found.
                        </td>
                      </tr>
                    ) : (
                      filteredClasses.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/80 transition"
                        >
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                            {item.id}
                          </td>

                          <td className="px-5 py-3.5 font-semibold text-slate-900">
                            {item.className}
                          </td>

                          <td className="px-5 py-3.5">
                            <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono text-xs font-semibold">
                              {item.classCode}
                            </span>
                          </td>

                          <td className="px-5 py-3.5 text-slate-600 max-w-xs truncate">
                            {item.description || 'N/A'}
                          </td>

                          <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1">
                            <button
                              type="button"
                              onClick={() =>
                                setModalState({
                                  mode: 'view',
                                  entity: 'class',
                                  item,
                                })
                              }
                              className="p-2 rounded-lg text-sky-600 hover:bg-sky-50"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEdit('class', item)}
                              className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setModalState({
                                  mode: 'delete',
                                  entity: 'class',
                                  item,
                                })
                              }
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Subjects Tab */}
          {activeTab === 'subjects' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

                  <input
                    type="text"
                    value={subjectSearch}
                    onChange={(e) => setSubjectSearch(e.target.value)}
                    placeholder="Search subjects by name or code..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">ID</th>
                      <th className="px-5 py-3.5">Subject Name</th>
                      <th className="px-5 py-3.5">Subject Code</th>
                      <th className="px-5 py-3.5">Description</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredSubjects.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                          No subjects found.
                        </td>
                      </tr>
                    ) : (
                      filteredSubjects.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/80 transition"
                        >
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                            {item.id}
                          </td>

                          <td className="px-5 py-3.5 font-semibold text-slate-900">
                            {item.subjectName}
                          </td>

                          <td className="px-5 py-3.5">
                            <span className="px-2.5 py-0.5 rounded-md bg-violet-50 text-violet-700 font-mono text-xs font-semibold">
                              {item.subjectCode}
                            </span>
                          </td>

                          <td className="px-5 py-3.5 text-slate-600 max-w-xs truncate">
                            {item.description || 'N/A'}
                          </td>

                          <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1">
                            <button
                              type="button"
                              onClick={() =>
                                setModalState({
                                  mode: 'view',
                                  entity: 'subject',
                                  item,
                                })
                              }
                              className="p-2 rounded-lg text-sky-600 hover:bg-sky-50"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEdit('subject', item)}
                              className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setModalState({
                                  mode: 'delete',
                                  entity: 'subject',
                                  item,
                                })
                              }
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Subject Assignments Tab */}
          {activeTab === 'assignments' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAssignSubjectTeacher}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4"
              >
                <h2 className="text-base font-bold text-slate-900">
                  Assign Subject to Teacher, Class &amp; Division
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <select
                    required
                    value={assignForm.subjectId}
                    onChange={(e) => setAssignForm((p) => ({ ...p, subjectId: e.target.value }))}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="">-- Select Subject --</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.subjectName} ({s.subjectCode})
                      </option>
                    ))}
                  </select>
                  <select
                    required
                    value={assignForm.teacherId}
                    onChange={(e) => setAssignForm((p) => ({ ...p, teacherId: e.target.value }))}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="">-- Select Teacher --</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.fullName} ({t.username})
                      </option>
                    ))}
                  </select>
                  <select
                    required
                    value={assignForm.classId}
                    onChange={(e) => setAssignForm((p) => ({ ...p, classId: e.target.value }))}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="">-- Select Class --</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.className} ({c.classCode})
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input
                      required
                      type="text"
                      value={assignForm.division}
                      onChange={(e) => setAssignForm((p) => ({ ...p, division: e.target.value.toUpperCase() }))}
                      placeholder="Division (e.g. A)"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm uppercase"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
                    >
                      Assign
                    </button>
                  </div>
                </div>
              </form>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3.5">Subject</th>
                        <th className="px-5 py-3.5">Teacher</th>
                        <th className="px-5 py-3.5">Class</th>
                        <th className="px-5 py-3.5">Division</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {subjectAssignments.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                            No subject assignments configured.
                          </td>
                        </tr>
                      ) : (
                        subjectAssignments.map((a) => (
                          <tr key={a.id} className="hover:bg-slate-50/80">
                            <td className="px-5 py-3.5 font-semibold text-slate-900">
                              {a.subjectName} <span className="font-mono text-xs text-indigo-600">({a.subjectCode})</span>
                            </td>
                            <td className="px-5 py-3.5 text-slate-700">{a.teacherName}</td>
                            <td className="px-5 py-3.5 text-slate-700">{a.className} ({a.classCode})</td>
                            <td className="px-5 py-3.5 font-semibold text-indigo-700">{a.division}</td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteAssignment(a.id)}
                                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                                title="Remove Assignment"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Attendance Logs Tab */}
          {activeTab === 'attendance' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-5 gap-3">
                <select
                  value={attFilter.classId}
                  onChange={(e) => setAttFilter((p) => ({ ...p, classId: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="">All Classes</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.className} ({c.classCode})</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={attFilter.division}
                  onChange={(e) => setAttFilter((p) => ({ ...p, division: e.target.value }))}
                  placeholder="Division (e.g. B)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm uppercase"
                />
                <select
                  value={attFilter.subjectId}
                  onChange={(e) => setAttFilter((p) => ({ ...p, subjectId: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.subjectName}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={attFilter.date}
                  onChange={(e) => setAttFilter((p) => ({ ...p, date: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => fetchAttendanceLogs(attFilter)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                >
                  {attendanceLoading ? 'Loading...' : 'Load Records'}
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">ZPRN</th>
                      <th className="px-5 py-3.5">Student</th>
                      <th className="px-5 py-3.5">Subject</th>
                      <th className="px-5 py-3.5">Class / Div</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {attendanceLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                          Click &quot;Load Records&quot; or adjust filters to inspect attendance logs.
                        </td>
                      </tr>
                    ) : (
                      attendanceLogs.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50/80">
                          <td className="px-5 py-3.5 font-mono text-xs text-indigo-700">{r.zprn || 'N/A'}</td>
                          <td className="px-5 py-3.5 font-semibold text-slate-900">{r.studentName}</td>
                          <td className="px-5 py-3.5 text-slate-700">{r.subjectName}</td>
                          <td className="px-5 py-3.5 text-slate-700">{r.className || 'N/A'} — {r.division || 'N/A'}</td>
                          <td className="px-5 py-3.5 text-slate-600">{String(r.attendanceDate || '').slice(0, 16).replace('T', ' ')}</td>
                          <td className="px-5 py-3.5 font-semibold text-emerald-700">{r.status}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Consolidated Parent Monthly Reports Tab */}
          {activeTab === 'parent-reports' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-wrap items-end gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Month</label>
                  <select
                    value={reportMonth}
                    onChange={(e) => setReportMonth(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Year</label>
                  <input
                    type="number"
                    min={2020}
                    max={2099}
                    value={reportYear}
                    onChange={(e) => setReportYear(e.target.value)}
                    className="w-28 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={fetchMonthlyPreviewAndStatus}
                  disabled={reportPreviewLoading}
                  className="px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100"
                >
                  {reportPreviewLoading ? 'Loading...' : 'Preview Consolidated Report & Status'}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleSendReport(e, 'monthly')}
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Sending...' : 'Send Consolidated Parent Emails'}
                </button>
              </div>

              {reportPreview.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 font-semibold text-slate-900">
                    Student Monthly Attendance Preview ({reportPreview.length})
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                          <th className="px-5 py-3">ZPRN</th>
                          <th className="px-5 py-3">Student</th>
                          <th className="px-5 py-3">Class / Div</th>
                          <th className="px-5 py-3">Parent Email</th>
                          <th className="px-5 py-3">Present / Total</th>
                          <th className="px-5 py-3">Overall %</th>
                          <th className="px-5 py-3">Standing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {reportPreview.map((row) => (
                          <tr key={row.studentId} className="hover:bg-slate-50/80">
                            <td className="px-5 py-3 font-mono text-xs text-indigo-700">{row.zprn || 'N/A'}</td>
                            <td className="px-5 py-3 font-semibold text-slate-900">{row.studentName}</td>
                            <td className="px-5 py-3 text-slate-700">{row.classCode} — {row.division}</td>
                            <td className="px-5 py-3 text-slate-600">{row.parentEmail || 'Missing'}</td>
                            <td className="px-5 py-3 text-slate-700">{row.overallPresent} / {row.overallTotal}</td>
                            <td className="px-5 py-3 font-semibold">{Number(row.overallPercentage || 0).toFixed(1)}%</td>
                            <td className="px-5 py-3 text-xs font-bold">{row.attendanceStatus}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {notificationStatuses.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 font-semibold text-slate-900">
                    Notification Delivery Log ({notificationStatuses.length})
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                          <th className="px-5 py-3">Student</th>
                          <th className="px-5 py-3">Parent Email</th>
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3">Sent At</th>
                          <th className="px-5 py-3">Triggered By</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {notificationStatuses.map((n) => (
                          <tr key={n.id}>
                            <td className="px-5 py-3 font-semibold text-slate-900">{n.studentName}</td>
                            <td className="px-5 py-3 text-slate-600">{n.recipientEmail || 'N/A'}</td>
                            <td className={`px-5 py-3 font-semibold ${n.status === 'SENT' ? 'text-emerald-700' : 'text-rose-700'}`}>{n.status}</td>
                            <td className="px-5 py-3 text-slate-600">{n.sentAt}</td>
                            <td className="px-5 py-3 text-slate-600">{n.sentBy}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AI Insights & Security Tab */}
          {activeTab === 'ai-insights' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    <h2 className="text-base font-bold text-slate-900">AI Attendance Assistant</h2>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {geminiConfigured ? 'Gemini Connected' : 'Local AI Analytics'}
                  </span>
                </div>
                <form onSubmit={handleAskAi} className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    placeholder="Ask e.g. 'Any GPS or biometric anomalies?' or 'Show students at risk'"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={aiAsking || !aiQuestion.trim()}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{aiAsking ? 'Analyzing...' : 'Ask AI'}</span>
                  </button>
                </form>
                <div className="flex flex-wrap gap-2 text-xs">
                  {['Show flagged GPS or biometric anomalies', 'Who is at risk below 75%?', 'Give attendance snapshot'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAiQuestion(preset)}
                      className="px-3 py-1 rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                {aiAnswer && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 whitespace-pre-line">
                    {aiAnswer.answer}
                  </div>
                )}
              </div>

              {/* Proxy & GPS Spoof Anomalies */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-rose-600" />
                    <h2 className="text-base font-semibold text-slate-900">Proxy &amp; Biometric Anomaly Feed</h2>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">{anomalies.length} flagged</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3.5">Student</th>
                        <th className="px-5 py-3.5">Subject</th>
                        <th className="px-5 py-3.5">Similarity / Live</th>
                        <th className="px-5 py-3.5">Distance / Mode</th>
                        <th className="px-5 py-3.5">Anomaly Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {anomalies.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                            No suspicious check-in anomalies detected.
                          </td>
                        </tr>
                      ) : (
                        anomalies.map((a) => (
                          <tr key={a.id} className="hover:bg-slate-50/80">
                            <td className="px-5 py-3.5 font-semibold text-slate-900">
                              {a.studentName} <span className="font-mono text-xs text-slate-500">({a.zprn || 'N/A'})</span>
                            </td>
                            <td className="px-5 py-3.5 text-slate-700">{a.subjectName} ({a.classCode || ''}-{a.division || ''})</td>
                            <td className="px-5 py-3.5 font-mono text-xs">
                              {a.faceSimilarity ?? '—'} / {a.livenessScore ?? '—'}
                            </td>
                            <td className="px-5 py-3.5 text-xs text-slate-600">
                              {a.distanceMeters != null ? `${a.distanceMeters}m` : '—'} | {a.livenessMode || 'PASSIVE'}
                            </td>
                            <td className="px-5 py-3.5 text-xs text-rose-700 font-medium">{a.anomalyReason}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* College-Wide At-Risk Students */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">Students Below 75% Attendance</h2>
                  <span className="text-xs font-semibold text-slate-500">{atRiskStudents.length} alerts</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3.5">Student</th>
                        <th className="px-5 py-3.5">ZPRN</th>
                        <th className="px-5 py-3.5">Subject</th>
                        <th className="px-5 py-3.5">Rate</th>
                        <th className="px-5 py-3.5">AI Recommendation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {atRiskStudents.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                            No students currently flagged below 75%.
                          </td>
                        </tr>
                      ) : (
                        atRiskStudents.map((r) => (
                          <tr key={`${r.studentId}-${r.subjectId}`} className="hover:bg-slate-50/80">
                            <td className="px-5 py-3.5 font-semibold text-slate-900">{r.studentName}</td>
                            <td className="px-5 py-3.5 font-mono text-xs text-indigo-700">{r.zprn || 'N/A'}</td>
                            <td className="px-5 py-3.5 text-slate-700">{r.subjectName}</td>
                            <td className="px-5 py-3.5 font-semibold text-rose-700">{r.attended}/{r.totalClasses} ({r.percentage}%)</td>
                            <td className="px-5 py-3.5 text-xs text-slate-600">{r.recommendation}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <AnalyticsPanel
              teacherCount={teachers.length}
              approvedCount={approvedStudents.length}
              pendingCount={pendingStudents.length}
              classCount={classes.length}
              subjectCount={subjects.length}
            />
          )}
        </main>
      </div>

      {/* Student Class History Modal */}
      <Modal
        open={Boolean(historyModal)}
        onClose={() => setHistoryModal(null)}
        title={historyModal ? `Class History — ${historyModal.studentName}` : 'Class History'}
      >
        {historyModal && (
          <div className="p-6 space-y-4">
            <div className="text-xs font-mono text-slate-500">ZPRN: {historyModal.zprn || 'N/A'}</div>
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {(historyModal.history || []).length === 0 ? (
                <p className="text-sm text-slate-500">No class assignment history recorded yet.</p>
              ) : (
                historyModal.history.map((h) => (
                  <div key={h.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {h.className} ({h.classCode}) — Division {h.assignedDivision || 'N/A'}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {h.startDate} to {h.endDate || 'Present'} | Assigned by: {h.assignedBy || 'System'}
                      </div>
                    </div>
                    {h.current && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Current
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Assign / Change Student Class Modal */}
{/* Assign / Change Student Class Modal */}
<Modal
  open={Boolean(classModal)}
  onClose={() => {
  setClassModal(null);
  setShowClassConfirmation(false);
}}
  title={
    classModal?.classId
      ? 'Change Student Class'
      : 'Assign Student Class'
  }
>
  {classModal && (
    <form
      onSubmit={handleAssignClass}
      className="p-6 space-y-4"
    >
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Student
        </label>

        <input
          type="text"
          value={`${classModal.fullName} (${classModal.username})`}
          readOnly
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
        />
      </div>

      {/* Original requested division */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Student Requested Division
        </label>

        <input
          type="text"
          value={classModal.requestedDivision || 'Not provided'}
          readOnly
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
        />

        <p className="text-xs text-slate-500 mt-1">
          This is the division requested during student registration.
        </p>
      </div>

      {/* Select class */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Select Class
        </label>

        <select
          required
          value={selectedClassId}
          onChange={(e) => setSelectedClassId(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
        >
          <option value="">-- Select Class --</option>

          {classes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.className} ({item.classCode})
            </option>
          ))}
        </select>
      </div>

      {/* Admin assigned division */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Assign Division
        </label>

        <select
          required
          value={selectedDivision}
          onChange={(e) => setSelectedDivision(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
        >
          <option value="">-- Select Division --</option>

          {['A', 'B', 'C', 'D', 'E', ...(selectedDivision && !['A', 'B', 'C', 'D', 'E'].includes(selectedDivision) ? [selectedDivision] : [])].map((division) => (
            <option key={division} value={division}>
              {division}
            </option>
          ))}
        </select>
      </div>

      {/* Effective date */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Effective From
        </label>

        <input
          type="date"
          required
          value={classStartDate}
          onChange={(e) => setClassStartDate(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
        />
      </div>

      <div className="pt-3 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={() => setClassModal(null)}
          className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            saving ||
            !selectedClassId ||
            !selectedDivision ||
            !classStartDate
          }
          className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </form>
  )}
</Modal>

{/* Confirm Class and Division Assignment */}
<Modal
  open={showClassConfirmation}
  onClose={() => {
    if (!saving) {
      setShowClassConfirmation(false);
    }
  }}
  title="Confirm Class and Division Assignment"
>
  {classModal && (
    <div className="p-6 space-y-4">
      <p className="text-sm text-slate-600">
        Please verify the following details before confirming this assignment.
      </p>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
          <span className="text-slate-500">Student</span>
          <span className="font-semibold text-right">
            {classModal.fullName}
          </span>
        </div>

        <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
          <span className="text-slate-500">Requested Division</span>
          <span className="font-semibold">
            {classModal.requestedDivision || 'Not provided'}
          </span>
        </div>

        <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
          <span className="text-slate-500">Assigned Class</span>
          <span className="font-semibold text-right">
            {classes.find(
              (item) => String(item.id) === String(selectedClassId)
            )?.className || 'Selected class'}
          </span>
        </div>

        <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
          <span className="text-slate-500">Assigned Division</span>
          <span className="font-semibold text-indigo-700">
            {selectedDivision}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="text-slate-500">Effective From</span>
          <span className="font-semibold">
            {classStartDate}
          </span>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
        Confirming this assignment will update the student's current class and division and preserve the previous assignment in class history.
      </div>

      <div className="pt-2 flex justify-end gap-2.5">
        <button
          type="button"
          disabled={saving}
          onClick={() => setShowClassConfirmation(false)}
          className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold disabled:opacity-50"
        >
          Go Back
        </button>

        <button
          type="button"
          onClick={confirmAssignClass}
          disabled={saving}
          className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Confirm Assignment'}
        </button>
      </div>
    </div>
  )}
</Modal>

      {/* View Modal */}
      <Modal
        open={modalState?.mode === 'view'}
        onClose={() => setModalState(null)}
        title={modalState ? `View ${modalState.entity}` : ''}
      >
        {modalState && (
          <div className="p-6 space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">ID</span>
              <span className="font-mono">{modalState.item.id}</span>
            </div>

            {modalState.entity === 'teacher' ||
            modalState.entity === 'student' ? (
              <>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Name</span>
                  <span className="font-semibold">
                    {modalState.item.fullName}
                  </span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Username</span>
                  <span>{modalState.item.username}</span>
                </div>

                <div className="flex justify-between py-2">
                  <span className="text-slate-500">Email</span>
                  <span>{modalState.item.email}</span>
                </div>

                {modalState.entity === 'student' && (
  <>
    <div className="pt-3 font-semibold text-slate-700">
      Academic Details
    </div>

    {[
      ['ZPRN', modalState.item.zprn],
      ['Department', modalState.item.department],
      ['Admission Academic Year', modalState.item.admissionAcademicYear],
      ['Requested Study Year', modalState.item.requestedStudyYear],
      ['Requested Division', modalState.item.requestedDivision],
['Assigned Class ID', modalState.item.classId],
['Assigned Division', modalState.item.assignedDivision],
    ].map(([label, value]) => (
      <div
        key={label}
        className="flex justify-between gap-4 py-2 border-b border-slate-100"
      >
        <span className="text-slate-500">{label}</span>
        <span className="font-medium text-right">
          {value || 'Not provided'}
        </span>
      </div>
    ))}
  </>
)}
              </>
            ) : (
              <>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Name</span>
                  <span className="font-semibold">
                    {modalState.item.className ||
                      modalState.item.subjectName}
                  </span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Code</span>
                  <span className="font-mono">
                    {modalState.item.classCode ||
                      modalState.item.subjectCode}
                  </span>
                </div>

                <div className="py-2">
                  <span className="text-slate-500 block mb-1">
                    Description
                  </span>
                  <p>{modalState.item.description || 'N/A'}</p>
                </div>
              </>
            )}

            <div className="pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setModalState(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={modalState?.mode === 'edit'}
        onClose={() => setModalState(null)}
        title={modalState ? `Edit ${modalState.entity}` : ''}
      >
        {modalState && (
          <form
            onSubmit={handleEditSubmit}
            className="p-6 space-y-4"
          >
            {modalState.entity === 'teacher' ||
            modalState.entity === 'student' ? (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>

                  <input
                    type="text"
                    maxLength={50}
                    required
                    value={editValues.fullName || ''}
                    onChange={(e) => {
                      const val = e.target.value;

                      setEditValues((previous) => ({
                        ...previous,
                        fullName: val,
                      }));

                      setEditNameError(
                        val && !validateFullName(val)
                          ? 'Full name must be letters only, at least 2 words, max 50 characters.'
                          : ''
                      );
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />

                  {editNameError && (
                    <p className="mt-1 text-xs text-rose-600">
                      {editNameError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Username
                  </label>

                  <input
                    type="text"
                    required
                    value={editValues.username || ''}
                    onChange={(e) =>
                      setEditValues((previous) => ({
                        ...previous,
                        username: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Email
                  </label>

                  <input
                    type="email"
                    required
                    value={editValues.email || ''}
                    onChange={(e) =>
                      setEditValues((previous) => ({
                        ...previous,
                        email: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {modalState.entity === 'class'
                      ? 'Class Name'
                      : 'Subject Name'}
                  </label>

                  <input
                    type="text"
                    required
                    value={
                      modalState.entity === 'class'
                        ? editValues.className || ''
                        : editValues.subjectName || ''
                    }
                    onChange={(e) =>
                      setEditValues((previous) => ({
                        ...previous,
                        [modalState.entity === 'class'
                          ? 'className'
                          : 'subjectName']: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {modalState.entity === 'class'
                      ? 'Class Code'
                      : 'Subject Code'}
                  </label>

                  <input
                    type="text"
                    required
                    value={
                      modalState.entity === 'class'
                        ? editValues.classCode || ''
                        : editValues.subjectCode || ''
                    }
                    onChange={(e) =>
                      setEditValues((previous) => ({
                        ...previous,
                        [modalState.entity === 'class'
                          ? 'classCode'
                          : 'subjectCode']: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Description
                  </label>

                  <textarea
                    rows={3}
                    value={editValues.description || ''}
                    onChange={(e) =>
                      setEditValues((previous) => ({
                        ...previous,
                        description: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            )}

            <div className="pt-3 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalState(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || Boolean(editNameError)}
                className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={modalState?.mode === 'delete'}
        onClose={() => setModalState(null)}
        title={modalState ? `Delete ${modalState.entity}` : ''}
        variant="danger"
      >
        {modalState && (
          <form
            onSubmit={handleDeleteSubmit}
            className="p-6 space-y-4"
          >
            <p className="text-sm text-slate-700">
              Are you sure you want to delete{' '}
              <strong>
                {modalState.item.fullName ||
                  modalState.item.className ||
                  modalState.item.subjectName}
              </strong>
              ?
            </p>

            <p className="text-xs text-rose-600 font-medium">
              This action cannot be undone.
            </p>

            <div className="pt-2 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalState(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold disabled:opacity-50"
              >
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Monthly Report Modal */}
      <Modal
        open={reportModal === 'monthly'}
        onClose={() => setReportModal(null)}
        title="Send Monthly Attendance Report"
      >
        <form
          onSubmit={(e) => handleSendReport(e, 'monthly')}
          className="p-6 space-y-4"
        >
          <p className="text-sm text-slate-600">
            An attendance summary email will be sent to all active students for the selected month.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Month
              </label>

              <select
                value={reportMonth}
                onChange={(e) => setReportMonth(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              >
                {MONTHS.map((month, index) => (
                  <option key={month} value={index + 1}>
                    {month}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Year
              </label>

              <input
                type="number"
                min={2020}
                max={2099}
                value={reportYear}
                onChange={(e) => setReportYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setReportModal(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
            >
              <Send className="w-4 h-4" />
              <span>
                {saving ? 'Sending...' : 'Send Reports'}
              </span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Overall Report Modal */}
      <Modal
        open={reportModal === 'overall'}
        onClose={() => setReportModal(null)}
        title="Send Overall Attendance Report"
      >
        <form
          onSubmit={(e) => handleSendReport(e, 'overall')}
          className="p-6 space-y-4"
        >
          <p className="text-sm text-slate-600">
            A complete attendance summary (all time, all subjects) will be sent to all active students and their parents.
          </p>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setReportModal(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
            >
              <Send className="w-4 h-4" />
              <span>
                {saving ? 'Sending...' : 'Send Overall Reports'}
              </span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
