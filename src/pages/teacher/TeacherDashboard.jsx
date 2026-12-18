import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  LayoutDashboard,
  BookOpen,
  Key,
  Menu,
  Clock,
  UserCheck,
  Eye,
  QrCode,
  Check,
  CheckCircle,
  AlertCircle,
  X,
  CalendarDays,
  Mail,
  Users,
  Sparkles,
  Send,
} from 'lucide-react';
import Chart from 'chart.js/auto';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';

function TeacherAnalytics({ subjectCount, approvedCount, pendingCount }) {
  const statusRef = useRef(null);
  const overviewRef = useRef(null);

  useEffect(() => {
    const charts = [];
    if (statusRef.current) {
      charts.push(
        new Chart(statusRef.current, {
          type: 'doughnut',
          data: {
            labels: ['Approved Students', 'Pending Students'],
            datasets: [
              {
                data: [approvedCount, pendingCount],
                backgroundColor: ['#10b981', '#f59e0b'],
                borderWidth: 0,
                hoverOffset: 8,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } },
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
            labels: ['Subjects', 'Approved Students', 'Pending Students'],
            datasets: [
              {
                label: 'Count',
                data: [subjectCount, approvedCount, pendingCount],
                backgroundColor: ['#6366f1', '#10b981', '#f59e0b'],
                borderRadius: 8,
                borderSkipped: false,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: 'rgba(15,23,42,0.06)' } },
              x: { grid: { display: false } },
            },
          },
        })
      );
    }
    return () => charts.forEach((c) => c.destroy());
  }, [subjectCount, approvedCount, pendingCount]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Student Approval Status</h3>
          <div className="h-64">
            <canvas ref={statusRef} />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Teaching Overview</h3>
          <div className="h-64">
            <canvas ref={overviewRef} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Quick Summary</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'My Subjects', value: subjectCount, bg: 'from-indigo-500 to-violet-600' },
            { label: 'Approved Students', value: approvedCount, bg: 'from-emerald-500 to-teal-500' },
            { label: 'Pending Approvals', value: pendingCount, bg: 'from-amber-500 to-orange-500' },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-xl bg-gradient-to-br ${stat.bg} p-5 text-white text-center shadow-sm`}>
              <div className="text-3xl font-bold">{stat.value}</div>
              <div className="text-xs font-medium text-white/90 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TeacherDashboard() {
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [teacherName, setTeacherName] = useState('Teacher');
  const [subjects, setSubjects] = useState([]);
  const [subjectAssignments, setSubjectAssignments] = useState([]);
  const [classMap, setClassMap] = useState({});
  const [approvedStudents, setApprovedStudents] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [approvedCount, setApprovedCount] = useState(0);

  const [approvingId, setApprovingId] = useState(null);
  
  const [allowedRadius, setAllowedRadius] = useState(100);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Monthly Report States
const [selectedSubjectId, setSelectedSubjectId] = useState('');
const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

const [monthlyReport, setMonthlyReport] = useState(null);
const [reportLoading, setReportLoading] = useState(false);

const [notificationStatus, setNotificationStatus] = useState(null);
const [notifyingParents, setNotifyingParents] = useState(false);

const [atRiskStudents, setAtRiskStudents] = useState([]);
const [geminiConfigured, setGeminiConfigured] = useState(false);
const [aiQuestion, setAiQuestion] = useState('');
const [aiAnswer, setAiAnswer] = useState(null);
const [aiAsking, setAiAsking] = useState(false);



const fetchDashboard = async () => {
  try {
    setLoading(true);

    const res = await api.get('/api/teacher/dashboard');

    setTeacherName(res.data?.teacher?.fullName || 'Teacher');
    setSubjects(res.data?.subjects || []);
    setSubjectAssignments(res.data?.subjectAssignments || []);
    setClassMap(res.data?.classMap || {});
    setApprovedStudents(res.data?.approvedStudents || []);
    setPendingStudents(res.data?.pendingStudents || []);
    setAtRiskStudents(res.data?.atRiskStudents || []);
    setGeminiConfigured(Boolean(res.data?.geminiConfigured));

    setApprovedCount(
      res.data?.approvedStudents?.length ??
      res.data?.approvedCount ??
      0
    );
  } catch (err) {
    setErrorMsg(
      err.response?.data?.message ||
      err.response?.data?.error ||
      'Failed to load teacher dashboard.'
    );
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchDashboard();
  }, []);



const handleGenerateQr = (assignment) => {
  if (!assignment?.subjectId || !assignment?.classId || !assignment?.division) {
    setErrorMsg('Subject, class and division details are missing.');
    return;
  }

  const params = new URLSearchParams({
    classId: assignment.classId,
    division: assignment.division,
    radius: String(allowedRadius),
  });

  navigate(
    `/teacher/subjects/${encodeURIComponent(assignment.subjectId)}/qr?${params.toString()}`
  );
};


  const handleGenerateMonthlyReport = async () => {
  if (!selectedSubjectId) {
    setErrorMsg('Please select a subject.');
    return;
  }

  setErrorMsg('');
  setSuccessMsg('');
  setReportLoading(true);
  setMonthlyReport(null);
  setNotificationStatus(null);

  try {
    const res = await api.get('/api/teacher/monthly-report', {
      params: {
        subjectId: selectedSubjectId,
        month: selectedMonth,
        year: selectedYear,
      },
    });

    setMonthlyReport(res.data);

    // Fetch parent notification status
    const statusRes = await api.get('/api/teacher/notification-status', {
      params: {
        subjectId: selectedSubjectId,
        month: selectedMonth,
        year: selectedYear,
      },
    });

    setNotificationStatus(statusRes.data);

  } catch (err) {
    setErrorMsg(
      err.response?.data?.error || 'Failed to generate monthly report.'
    );
  } finally {
    setReportLoading(false);
  }
};


const handleNotifyParents = async () => {
  if (!selectedSubjectId || !monthlyReport) {
    setErrorMsg('Please generate the monthly report first.');
    return;
  }

  const alreadySent = notificationStatus?.notifiedCount || 0;
  const totalStudents = monthlyReport.totalStudents || 0;

  if (alreadySent >= totalStudents) {
    setErrorMsg('Reports have already been sent to all students.');
    return;
  }

  const confirmed = window.confirm(
    `Send monthly attendance reports to parents?\n\n` +
    `Students: ${totalStudents}\n` +
    `Already notified: ${alreadySent}\n` +
    `Month: ${selectedMonth}/${selectedYear}`
  );

  if (!confirmed) return;

  setNotifyingParents(true);
  setErrorMsg('');
  setSuccessMsg('');

  try {
    const res = await api.post('/api/teacher/notify-parents', {
      subjectId: selectedSubjectId,
      month: selectedMonth,
      year: selectedYear,
    });

    setSuccessMsg(
      `Notification completed! Sent: ${res.data.sent}, ` +
      `Skipped: ${res.data.skipped}, Failed: ${res.data.failed}`
    );

    // Refresh notification status
    const statusRes = await api.get('/api/teacher/notification-status', {
      params: {
        subjectId: selectedSubjectId,
        month: selectedMonth,
        year: selectedYear,
      },
    });

    setNotificationStatus(statusRes.data);

  } catch (err) {
    setErrorMsg(
      err.response?.data?.error || 'Failed to notify parents.'
    );
  } finally {
    setNotifyingParents(false);
  }
};
  const handleApproveStudent = async (studentId) => {
    setApprovingId(studentId);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await api.post(`/api/teacher/approve-student/${studentId}`);
      setSuccessMsg(res.data?.message || 'Student approved successfully.');
      fetchDashboard();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to approve student.');
    } finally {
      setApprovingId(null);
    }
  };

  const handleAskAi = async (e) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiAsking(true);
    setErrorMsg('');
    try {
      const res = await api.post('/api/teacher/ai-assistant', { question: aiQuestion.trim() });
      setAiAnswer(res.data);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'AI Assistant request failed.');
    } finally {
      setAiAsking(false);
    }
  };

  const navItems = [
    { label: 'Dashboard', to: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'Add Subject', to: '/teacher/add-subject', icon: BookOpen },
  ];
  const accountItems = [{ label: 'Change Password', to: '/change-password', icon: Key }];

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar title="Teacher Panel" navItems={navItems} accountItems={accountItems} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={() => setMobileOpen(true)} className="p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100">
              <Menu className="w-6 h-6" />
            </button>
            <span className="font-bold text-slate-900">Teacher Panel</span>
          </div>
          <Link to="/teacher/add-subject" className="text-xs font-semibold text-indigo-600">
            + Add Subject
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Teacher Dashboard</h1>
              <p className="text-sm text-slate-500 mt-1">
                Welcome back, <span className="font-semibold text-slate-700">{teacherName}</span>
              </p>
            </div>
            <Link
              to="/teacher/add-subject"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-sm hover:from-indigo-700 hover:to-violet-700 transition self-start sm:self-auto"
            >
              <BookOpen className="w-4 h-4" />
              <span>Add Subject</span>
            </Link>
          </div>

          {/* Alerts */}
          {successMsg && (
            <div className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{successMsg}</div>
              <button type="button" onClick={() => setSuccessMsg('')} className="text-emerald-500 hover:text-emerald-700">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {errorMsg && (
            <div className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMsg}</div>
              <button type="button" onClick={() => setErrorMsg('')} className="text-rose-500 hover:text-rose-700">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1.5 border-b border-slate-200 pb-2 mb-6">
         {[
              { id: 'overview', label: 'Overview' },
              { id: 'students', label: 'Assigned Students' },
              { id: 'ai-insights', label: `AI Insights (${atRiskStudents.length})` },
              { id: 'analytics', label: 'Analytics' },
              { id: 'monthly-reports', label: 'Monthly Reports' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                  activeTab === tab.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-md shadow-indigo-600/20 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-indigo-100">My Subjects</div>
                    <div className="text-3xl font-bold mt-1">{loading ? '—' : subjects.length}</div>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                    <BookOpen className="w-6 h-6" />
                  </div>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 p-6 text-white shadow-md shadow-amber-500/20 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-amber-100">Pending Students</div>
                    <div className="text-3xl font-bold mt-1">{loading ? '—' : pendingStudents.length}</div>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                    <Clock className="w-6 h-6" />
                  </div>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-md shadow-emerald-600/20 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-emerald-100">Approved Students</div>
                    <div className="text-3xl font-bold mt-1">{loading ? '—' : approvedCount}</div>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                    <UserCheck className="w-6 h-6" />
                  </div>
                </div>
              </div>


{/* My Subject Assignments */}
<div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
  <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
    <h2 className="text-base font-semibold text-slate-900">
      My Subject Assignments
    </h2>
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 text-xs">
        <span className="font-semibold text-slate-500">QR Radius:</span>
        <select
          value={allowedRadius}
          onChange={(e) => setAllowedRadius(Number(e.target.value))}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
        >
          <option value={100}>100m</option>
          <option value={200}>200m</option>
        </select>
      </div>
      <span className="text-xs font-semibold text-slate-500">
        {subjectAssignments.length} assignments
      </span>
    </div>
  </div>

  <div className="overflow-x-auto">
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <th className="px-6 py-3.5">Subject Name</th>
          <th className="px-6 py-3.5">Subject Code</th>
          <th className="px-6 py-3.5">Class</th>
          <th className="px-6 py-3.5">Division</th>
          <th className="px-6 py-3.5 text-right">Actions</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-slate-100 text-sm">
        {subjectAssignments.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
              No subject assignments found. Please add a subject first.
            </td>
          </tr>
        ) : (
          subjectAssignments.map((assignment) => {
            const subject = subjects.find(
              (item) => String(item.id) === String(assignment.subjectId)
            );

            const assignmentKey = [
              assignment.subjectId,
              assignment.classId,
              assignment.division,
            ].join('-');

            return (
              <tr key={assignmentKey} className="hover:bg-slate-50/80 transition">
                <td className="px-6 py-3.5 font-semibold text-slate-900">
                  {subject?.subjectName || 'Unknown Subject'}
                </td>

                <td className="px-6 py-3.5">
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono text-xs font-semibold">
                    {subject?.subjectCode || 'N/A'}
                  </span>
                </td>

                <td className="px-6 py-3.5 text-slate-700">
                  {classMap[assignment.classId]
                    ? `${classMap[assignment.classId].className} (${classMap[assignment.classId].classCode})`
                    : assignment.classId}
                </td>

                <td className="px-6 py-3.5 text-slate-700">
                  {assignment.division}
                </td>

                <td className="px-6 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      to={`/teacher/view-attendance/${assignment.subjectId}?classId=${encodeURIComponent(assignment.classId)}&division=${encodeURIComponent(assignment.division)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Attendance</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleGenerateQr(assignment)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Generate QR</span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  </div>
</div>


              {/* Pending Student Approvals */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">Pending Student Approvals</h2>
                  {pendingStudents.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
                      {pendingStudents.length} waiting
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-6 py-3.5">Name</th>
                        <th className="px-6 py-3.5">Username</th>
                        <th className="px-6 py-3.5">Email</th>
                        <th className="px-6 py-3.5">Registration Date</th>
                        <th className="px-6 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {pendingStudents.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                            No pending student approvals.
                          </td>
                        </tr>
                      ) : (
                        pendingStudents.map((student) => (
                          <tr key={student.id} className="hover:bg-slate-50/80 transition">
                            <td className="px-6 py-3.5 font-semibold text-slate-900">{student.fullName || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-slate-600">{student.username || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-slate-600">{student.email || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-slate-500 whitespace-nowrap">{student.createdAt || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                disabled={approvingId === student.id}
                                onClick={() => handleApproveStudent(student.id)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 shadow-sm transition"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>{approvingId === student.id ? 'Approving...' : 'Approve'}</span>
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

          {/* ASSIGNED STUDENTS TAB */}
          {activeTab === 'students' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Students in My Assigned Classes</h2>
                <span className="text-xs font-semibold text-slate-500">{approvedStudents.length} students</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-3.5">ZPRN</th>
                      <th className="px-6 py-3.5">Name</th>
                      <th className="px-6 py-3.5">Class</th>
                      <th className="px-6 py-3.5">Division</th>
                      <th className="px-6 py-3.5">Department</th>
                      <th className="px-6 py-3.5">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {approvedStudents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                          No assigned students found for your classes/divisions yet.
                        </td>
                      </tr>
                    ) : (
                      approvedStudents.map((stu) => {
                        const cls = classMap[stu.classId];
                        return (
                          <tr key={stu.id} className="hover:bg-slate-50/80 transition">
                            <td className="px-6 py-3.5 font-mono text-xs font-semibold text-indigo-700">{stu.zprn || 'N/A'}</td>
                            <td className="px-6 py-3.5 font-semibold text-slate-900">{stu.fullName}</td>
                            <td className="px-6 py-3.5 text-slate-700">{cls ? `${cls.className} (${cls.classCode})` : 'N/A'}</td>
                            <td className="px-6 py-3.5 font-semibold text-slate-700">{stu.assignedDivision || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-slate-600">{stu.department || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-slate-600">{stu.email}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && (
            <TeacherAnalytics
              subjectCount={subjects.length}
              approvedCount={approvedCount}
              pendingCount={pendingStudents.length}
            />
          )}



{/* MONTHLY REPORTS TAB */}
{activeTab === 'monthly-reports' && (
  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">

    <div className="flex items-center gap-3 mb-2">
      <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center">
        <CalendarDays className="w-6 h-6 text-indigo-600" />
      </div>
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Monthly Attendance Reports
        </h2>
        <p className="text-sm text-slate-500">
          Generate attendance reports and notify parents.
        </p>
      </div>
    </div>

    <div className="mt-6 space-y-5">

      {/* Report Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Select Subject
          </label>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm"
          >
            <option value="">Choose Subject</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.subjectName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Select Month
          </label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm"
          >
            {[
              'January', 'February', 'March', 'April',
              'May', 'June', 'July', 'August',
              'September', 'October', 'November', 'December'
            ].map((month, index) => (
              <option key={month} value={index + 1}>
                {month}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Select Year
          </label>
          <input
            type="number"
            min="2000"
            max={new Date().getFullYear()}
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm"
          />
        </div>
      </div>

      {/* Generate Report */}
      <button
        type="button"
        onClick={handleGenerateMonthlyReport}
        disabled={reportLoading}
        className="px-5 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
      >
        {reportLoading ? 'Generating Report...' : 'Generate Monthly Report'}
      </button>




{/* Monthly Report Summary Cards */}
{monthlyReport && (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">

    {/* Total Students */}
    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-700">
            Total Students
          </p>
          <h3 className="text-3xl font-bold text-indigo-900 mt-2">
            {monthlyReport.totalStudents || 0}
          </h3>
        </div>
        <Users className="w-9 h-9 text-indigo-500" />
      </div>
    </div>

    {/* Total Present */}
    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">
            Total Present
          </p>
          <h3 className="text-3xl font-bold text-emerald-900 mt-2">
            {(monthlyReport.students || []).reduce(
              (total, student) => total + Number(student.present || 0), 0
            )}
          </h3>
        </div>
        <UserCheck className="w-9 h-9 text-emerald-500" />
      </div>
    </div>

    {/* Parents Notified */}
    <div className="bg-violet-50 border border-violet-100 rounded-xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-violet-700">
            Parents Notified
          </p>
          <h3 className="text-3xl font-bold text-violet-900 mt-2">
            {notificationStatus?.notifiedCount || 0}
            <span className="text-lg text-violet-600">
              /{monthlyReport.totalStudents || 0}
            </span>
          </h3>
        </div>
        <Mail className="w-9 h-9 text-violet-500" />
      </div>
    </div>

  </div>
)}



      {/* Report Table */}
      {monthlyReport && (
        <div className="border border-slate-200 rounded-xl overflow-hidden">

          <div className="p-5 bg-slate-50 border-b border-slate-200">
            <h3 className="font-bold text-slate-900">
              {monthlyReport.subjectName} - Monthly Report
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {selectedMonth}/{selectedYear} | Total Students: {monthlyReport.totalStudents}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Student Name</th>
                  <th className="px-5 py-3">Total Classes</th>
                  <th className="px-5 py-3">Present</th>
                  <th className="px-5 py-3">Absent</th>
                  <th className="px-5 py-3">Attendance %</th>
                  <th className="px-5 py-3">Notification</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm">
                {(monthlyReport.students || []).map((student) => {
                  const notified =
                    notificationStatus?.notifiedStudentIds?.includes(
                      student.studentId
                    );

                  return (
                    <tr key={student.studentId}>
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {student.studentName}
                      </td>
                      <td className="px-5 py-4">{student.totalClasses}</td>
                      <td className="px-5 py-4 text-emerald-600 font-semibold">
                        {student.present}
                      </td>
                      <td className="px-5 py-4 text-rose-600 font-semibold">
                        {student.absent}
                      </td>
                      <td className="px-5 py-4 font-semibold">
                        {Number(student.percentage).toFixed(1)}%
                      </td>
                      <td className="px-5 py-4">
                        {notified ? (
                          <span className="text-emerald-600 font-semibold">
                            <CheckCircle className="w-4 h-4 inline mr-1" />
                            Sent
                          </span>
                        ) : (
                          <span className="text-amber-600 font-semibold">
                            Not Sent
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {(monthlyReport.students || []).length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                      No students found for this report.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Notify Parents */}
          <div className="p-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-sm text-slate-500">
              Notified: {notificationStatus?.notifiedCount || 0} / {monthlyReport.totalStudents}
            </p>

            <button
              type="button"
              onClick={handleNotifyParents}
              disabled={
                notifyingParents ||
                (notificationStatus?.notifiedCount || 0) >= monthlyReport.totalStudents
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
            >
              <Mail className="w-4 h-4" />
              {notifyingParents ? 'Sending Emails...' : 'Notify Parents'}
            </button>
          </div>
            </div>
          )}

        </div>
      </div>
    )}

          {/* AI INSIGHTS TAB */}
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
                    placeholder="Ask e.g. 'Which of my students are at risk below 75%?'"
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
                {aiAnswer && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 whitespace-pre-line">
                    {aiAnswer.answer}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">Early Defaulter Risk Alerts (Below 75%)</h2>
                  <span className="text-xs font-semibold text-slate-500">{atRiskStudents.length} alerts</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3.5">Student</th>
                        <th className="px-5 py-3.5">ZPRN</th>
                        <th className="px-5 py-3.5">Subject</th>
                        <th className="px-5 py-3.5">Attendance</th>
                        <th className="px-5 py-3.5">Risk</th>
                        <th className="px-5 py-3.5">Recommendation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {atRiskStudents.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                            No students in your assigned classes are currently below 75%.
                          </td>
                        </tr>
                      ) : (
                        atRiskStudents.map((row) => (
                          <tr key={`${row.studentId}-${row.subjectId}`} className="hover:bg-slate-50/80">
                            <td className="px-5 py-3.5 font-semibold text-slate-900">{row.studentName}</td>
                            <td className="px-5 py-3.5 font-mono text-xs text-indigo-700">{row.zprn || 'N/A'}</td>
                            <td className="px-5 py-3.5 text-slate-700">{row.subjectName} ({row.subjectCode})</td>
                            <td className="px-5 py-3.5 font-semibold">{row.attended}/{row.totalClasses} ({row.percentage}%)</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                row.riskLevel === 'CRITICAL' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                              }`}>
                                {row.riskLevel}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-xs text-slate-600">{row.recommendation}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}