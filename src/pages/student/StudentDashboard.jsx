import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Clock,
  QrCode,
  Key,
  Menu,
  BookOpen,
  Calendar,
  RefreshCw,
  AlertCircle,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import Chart from 'chart.js/auto';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';

function StudentAnalytics({ records, subjects, subjectMap, presentCount, absentCount, lateCount }) {
  const statusRef = useRef(null);
  const subjectRef = useRef(null);

  const perSubject = useMemo(() => {
    const map = {};
    subjects.forEach((s) => {
      map[s.subjectName] = 0;
    });
    records.forEach((r) => {
      const name = r.subjectName || subjectMap[r.subjectId]?.subjectName || 'Unknown';
      if ((r.status || '').toUpperCase() === 'PRESENT') {
        map[name] = (map[name] || 0) + 1;
      }
    });
    const labels = Object.keys(map);
    return {
      labels: labels.length > 0 ? labels : ['No Subjects'],
      counts: labels.length > 0 ? Object.values(map) : [0],
    };
  }, [records, subjects, subjectMap]);

  useEffect(() => {
    const charts = [];
    if (statusRef.current) {
      charts.push(
          new Chart(statusRef.current, {
            type: 'doughnut',
            data: {
              labels: ['Present', 'Absent', 'Late'],
              datasets: [
                {
                  data: [presentCount, absentCount, lateCount],
                  backgroundColor: ['#10b981', '#f43f5e', '#f59e0b'],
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
    if (subjectRef.current) {
      charts.push(
          new Chart(subjectRef.current, {
            type: 'bar',
            data: {
              labels: perSubject.labels,
              datasets: [
                {
                  label: 'Classes Attended',
                  data: perSubject.counts,
                  backgroundColor: '#6366f1',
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
  }, [presentCount, absentCount, lateCount, perSubject]);

  const total = records.length;
  const percentage = total > 0 ? Math.round((presentCount / total) * 100) : 0;

  return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Attendance Status Breakdown</h3>
            <div className="h-64">
              <canvas ref={statusRef} />
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Classes Attended by Subject</h3>
            <div className="h-64">
              <canvas ref={subjectRef} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Attendance Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Sessions', value: total, bg: 'from-indigo-500 to-violet-600' },
              { label: 'Present', value: presentCount, bg: 'from-emerald-500 to-teal-500' },
              { label: 'Absent / Late', value: absentCount + lateCount, bg: 'from-amber-500 to-orange-500' },
              { label: 'Attendance Rate', value: `${percentage}%`, bg: 'from-sky-500 to-cyan-500' },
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

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [student, setStudent] = useState(null);
  const [classEntity, setClassEntity] = useState(null);
  const [stats, setStats] = useState(null);
  const [subjectStats, setSubjectStats] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [subjectMap, setSubjectMap] = useState({});
  const [teacherMap, setTeacherMap] = useState({});
  const [aiInsights, setAiInsights] = useState(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await api.get('/api/student/dashboard');
      const studentData = res.data?.student || null;
      if (studentData && studentData.approved === false) {
        navigate('/student/pending', { replace: true });
        return;
      }
      setStudent(studentData);
      setClassEntity(res.data?.classEntity || null);
      setStats(res.data?.stats || null);
      setSubjectStats(res.data?.subjectStats || []);
      setMonthlySummary(res.data?.monthlySummary || []);
      setSubjects(res.data?.subjects || []);
      setAttendanceList(res.data?.attendanceList || []);
      setSubjectMap(res.data?.subjectMap || {});
      setTeacherMap(res.data?.teacherMap || {});
      setAiInsights(res.data?.aiInsights || null);
    } catch (err) {
      if (err.response?.status === 403) {
        navigate('/student/pending', { replace: true });
        return;
      }
      setErrorMsg(err.response?.data?.error || 'Failed to load student dashboard.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const presentCount = useMemo(
      () => attendanceList.filter((r) => (r.status || '').toUpperCase() === 'PRESENT').length,
      [attendanceList]
  );
  const absentCount = useMemo(
      () => attendanceList.filter((r) => (r.status || '').toUpperCase() === 'ABSENT').length,
      [attendanceList]
  );
  const lateCount = useMemo(
      () => attendanceList.filter((r) => (r.status || '').toUpperCase() === 'LATE').length,
      [attendanceList]
  );

  const todayFormatted = useMemo(() => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }, []);

  const navItems = [
    { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
    { label: 'View Attendance', to: '/student/view-attendance', icon: Clock },
    { label: 'Scan QR', to: '/student/mark-attendance-qr', icon: QrCode },
  ];
  const accountItems = [{ label: 'Change Password', to: '/change-password', icon: Key }];

  return (
      <div className="min-h-screen flex bg-slate-50">
        <Sidebar title="Student Panel" navItems={navItems} accountItems={accountItems} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
          {/* Mobile Top Bar */}
          <header className="lg:hidden sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <button type="button" onClick={() => setMobileOpen(true)} className="p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100">
                <Menu className="w-6 h-6" />
              </button>
              <span className="font-bold text-slate-900">Student Panel</span>
            </div>
            <Link to="/student/mark-attendance-qr" className="text-xs font-semibold text-indigo-600">
              Scan QR
            </Link>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Student Dashboard</h1>
                <p className="text-sm text-slate-500 mt-1">
                  Welcome back, <span className="font-semibold text-slate-700">{student?.fullName || 'Student'}</span>
                </p>
              </div>
              <div>
                <Link
                    to="/student/mark-attendance-qr"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-sm hover:from-indigo-700 hover:to-violet-700 transition"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Scan QR Attendance</span>
                </Link>
              </div>
            </div>

            {errorMsg && (
                <div className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-1.5 border-b border-slate-200 pb-2 mb-6">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'analytics', label: 'Analytics' },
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
                  {/* Profile & Academic Assignment Summary */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <h2 className="text-base font-bold text-slate-900">Academic Profile</h2>
                        <p className="text-xs text-slate-500 mt-0.5">Verified academic registration &amp; current class assignment (managed by Admin)</p>
                      </div>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto">
                        {student?.approved !== false ? 'Verified & Approved' : 'Pending Approval'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-4 text-sm">
                      <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">ZPRN</div>
                        <div className="font-mono font-bold text-slate-800 mt-0.5">{student?.zprn || 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">Assigned Class</div>
                        <div className="font-semibold text-slate-800 mt-0.5">
                          {classEntity ? `${classEntity.className} (${classEntity.classCode})` : 'Not Assigned'}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">Division</div>
                        <div className="font-semibold text-indigo-700 mt-0.5">{student?.assignedDivision || 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">Academic Year</div>
                        <div className="font-semibold text-slate-800 mt-0.5">{student?.admissionAcademicYear || 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">Department</div>
                        <div className="font-semibold text-slate-800 mt-0.5">{student?.department || 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">Overall %</div>
                        <div className="font-bold text-emerald-700 mt-0.5">
                          {stats ? `${Number(stats.overallPercentage || 0).toFixed(1)}%` : '—'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3 Stat Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-md shadow-indigo-600/20 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-100">ENROLLED SUBJECTS</div>
                        <div className="text-3xl font-bold mt-1">{loading ? '—' : subjects.length}</div>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                        <BookOpen className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-md shadow-emerald-600/20 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-emerald-100">OVERALL ATTENDANCE</div>
                        <div className="text-3xl font-bold mt-1">
                          {loading ? '—' : `${stats?.attendedCount ?? attendanceList.length} (${Number(stats?.overallPercentage || 0).toFixed(1)}%)`}
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                        <Clock className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 p-6 text-white shadow-md shadow-sky-600/20 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-sky-100">TODAY&apos;S DATE</div>
                        <div className="text-3xl font-bold mt-1">{todayFormatted}</div>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                        <Calendar className="w-6 h-6" />
                      </div>
                    </div>
                  </div>

                  {/* AI Attendance Advisor */}
                  {aiInsights && (
                    <div className={`rounded-2xl border p-6 shadow-sm ${
                      aiInsights.overallRiskLevel === 'CRITICAL'
                        ? 'bg-rose-50/70 border-rose-200'
                        : aiInsights.overallRiskLevel === 'AT_RISK'
                        ? 'bg-amber-50/70 border-amber-200'
                        : 'bg-indigo-50/60 border-indigo-200'
                    }`}>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                            <Sparkles className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h2 className="text-base font-bold text-slate-900">AI Attendance Advisor</h2>
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                aiInsights.overallRiskLevel === 'CRITICAL'
                                  ? 'bg-rose-100 text-rose-800'
                                  : aiInsights.overallRiskLevel === 'AT_RISK'
                                  ? 'bg-amber-100 text-amber-800'
                                  : aiInsights.overallRiskLevel === 'SAFE'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-200 text-slate-700'
                              }`}>
                                {aiInsights.overallRiskLevel || 'NO_DATA'}
                              </span>
                            </div>
                            <p className="text-sm text-slate-700 mt-1">{aiInsights.headlineRecommendation}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 shrink-0">
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="w-4 h-4 text-indigo-600" />
                            Target: {aiInsights.minimumRequiredPercentage ?? 75}%
                          </span>
                          {Number(aiInsights.classesNeededForTarget) > 0 && (
                            <span className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-800">
                              Need +{aiInsights.classesNeededForTarget} class(es)
                            </span>
                          )}
                        </div>
                      </div>
                      {(aiInsights.prioritySuggestions || []).length > 0 && (
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {aiInsights.prioritySuggestions.map((s) => (
                            <div key={s.subjectCode || s.subjectName} className="rounded-xl bg-white/90 border border-slate-200/80 px-4 py-2.5 text-xs text-slate-700">
                              <span className="font-bold text-slate-900">{s.subjectName}:</span> {s.recommendation}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Quick Actions */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                    <h2 className="text-sm font-semibold text-slate-800 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <Link
                          to="/student/mark-attendance-qr"
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-emerald-200 bg-emerald-50/60 text-emerald-700 text-sm font-semibold hover:bg-emerald-100/70 transition"
                      >
                        <QrCode className="w-4 h-4" />
                        <span>Scan QR</span>
                      </Link>
                      <Link
                          to="/student/view-attendance"
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-indigo-200 bg-indigo-50/60 text-indigo-700 text-sm font-semibold hover:bg-indigo-100/70 transition"
                      >
                        <Clock className="w-4 h-4" />
                        <span>View Attendance</span>
                      </Link>
                      <button
                          type="button"
                          onClick={fetchDashboard}
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-700 text-sm font-semibold hover:bg-slate-100 transition"
                      >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        <span>Refresh</span>
                      </button>
                    </div>
                  </div>

                  {/* Subject-Wise Attendance Summary */}
                  {subjectStats.length > 0 && (
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="text-base font-semibold text-slate-900">Subject-Wise Attendance Summary</h2>
                        <span className="text-xs font-semibold text-slate-500">{subjectStats.length} subjects</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                              <th className="px-6 py-3.5">Subject</th>
                              <th className="px-6 py-3.5">Code</th>
                              <th className="px-6 py-3.5">Sessions</th>
                              <th className="px-6 py-3.5">Attended</th>
                              <th className="px-6 py-3.5">Percentage</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-sm">
                            {subjectStats.map((row) => (
                              <tr key={row.subjectId} className="hover:bg-slate-50/80 transition">
                                <td className="px-6 py-3.5 font-semibold text-slate-900">{row.subjectName}</td>
                                <td className="px-6 py-3.5 font-mono text-xs text-indigo-700">{row.subjectCode}</td>
                                <td className="px-6 py-3.5 text-slate-700">{row.totalClasses}</td>
                                <td className="px-6 py-3.5 text-emerald-700 font-semibold">{row.attended}</td>
                                <td className="px-6 py-3.5">
                                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                    Number(row.percentage) >= 75
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : Number(row.percentage) >= 60
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-rose-50 text-rose-700'
                                  }`}>
                                    {Number(row.percentage || 0).toFixed(1)}%
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Monthly Summary */}
                  {monthlySummary.length > 0 && (
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                      <h2 className="text-base font-semibold text-slate-900 mb-4">Monthly Attendance Summary</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {monthlySummary.map((m) => (
                          <div key={m.month} className="rounded-xl border border-slate-200 p-4 bg-slate-50/60">
                            <div className="text-xs font-semibold uppercase text-slate-500">{m.month}</div>
                            <div className="mt-1 flex items-baseline justify-between">
                              <span className="text-xl font-bold text-slate-900">{m.attended} attended</span>
                              <span className="text-xs text-slate-500">{m.totalMarked} records</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Available Subjects */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                      <h2 className="text-base font-semibold text-slate-900">Available Subjects</h2>
                      <span className="text-xs font-semibold text-slate-500">{subjects.length} subjects</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <th className="px-6 py-3.5">SUBJECT NAME</th>
                          <th className="px-6 py-3.5">SUBJECT CODE</th>
                          <th className="px-6 py-3.5">TEACHER</th>
                          <th className="px-6 py-3.5">DESCRIPTION</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                        {subjects.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                                No subjects available yet.
                              </td>
                            </tr>
                        ) : (
                            subjects.map((sub) => {
                              const teacherName = sub.teacherName || teacherMap[sub.teacherId]?.fullName || 'N/A';
                              return (
                                  <tr key={sub.id} className="hover:bg-slate-50/80 transition">
                                    <td className="px-6 py-3.5 font-semibold text-slate-900">{sub.subjectName}</td>
                                    <td className="px-6 py-3.5">
                                <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono text-xs font-semibold">
                                  {sub.subjectCode}
                                </span>
                                    </td>
                                    <td className="px-6 py-3.5 text-slate-700">{teacherName}</td>
                                    <td className="px-6 py-3.5 text-slate-600">{sub.description || 'N/A'}</td>
                                  </tr>
                              );
                            })
                        )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
            )}

            {/* ANALYTICS TAB */}
            {activeTab === 'analytics' && (
                <StudentAnalytics
                    records={attendanceList}
                    subjects={subjects}
                    subjectMap={subjectMap}
                    presentCount={presentCount}
                    absentCount={absentCount}
                    lateCount={lateCount}
                />
            )}
          </main>
        </div>
      </div>
  );
}