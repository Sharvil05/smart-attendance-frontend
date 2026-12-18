import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Menu,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Info,
  X,
  ChevronDown,
} from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';

export default function TeacherAddSubject() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [classes, setClasses] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);

  const [classId, setClassId] = useState('');
  const [division, setDivision] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');

  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [description, setDescription] = useState('');
  const [subjectNameError, setSubjectNameError] = useState('');

  const [serverError, setServerError] = useState('');
  const [serverSuccess, setServerSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load classes and available subjects.
  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await api.get('/api/teacher/add-subject');

        setClasses(res.data?.classes || []);
        setAllSubjects(res.data?.allSubjects || []);
      } catch (err) {
        setServerError(
          err.response?.data?.error ||
          'Failed to load classes and subjects.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Show all available subjects once a class is selected (supports multi-class/general subjects)
  const filteredSubjects = useMemo(() => {
    if (!classId) return [];
    return [...allSubjects].sort((a, b) => {
      const aMatch = String(a.classId) === String(classId) ? 0 : (a.classId == null ? 1 : 2);
      const bMatch = String(b.classId) === String(classId) ? 0 : (b.classId == null ? 1 : 2);
      if (aMatch !== bMatch) return aMatch - bMatch;
      return (a.subjectName || '').localeCompare(b.subjectName || '');
    });
  }, [allSubjects, classId]);

  // Subject names can contain numbers and symbols, e.g. C++ and Python 3.
  const validateSubjectName = (value) => {
    const name = value.trim();
    return name.length >= 2 && name.length <= 100;
  };

  const handleClassChange = (e) => {
    setClassId(e.target.value);
    setDivision('');
    setSelectedSubjectId('');
    setSubjectName('');
    setSubjectCode('');
    setDescription('');
    setSubjectNameError('');
    setServerError('');
    setServerSuccess('');
  };

  // Select an existing subject or clear the form for a new subject.
  const handleExistingSubjectChange = (e) => {
    const subId = e.target.value;

    setSelectedSubjectId(subId);
    setSubjectNameError('');
    setServerError('');

    if (!subId) {
      setSubjectName('');
      setSubjectCode('');
      setDescription('');
      return;
    }

    const found = filteredSubjects.find(
      (subject) => String(subject.id) === String(subId)
    );

    if (found) {
      setSubjectName(found.subjectName || '');
      setSubjectCode(found.subjectCode || '');
      setDescription(found.description || '');
    }
  };

  const resetForm = () => {
    setClassId('');
    setDivision('');
    setSelectedSubjectId('');
    setSubjectName('');
    setSubjectCode('');
    setDescription('');
    setSubjectNameError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setServerError('');
    setServerSuccess('');

    if (!classId) {
      setServerError('Please select a class.');
      return;
    }

    if (!division.trim()) {
      setServerError('Please enter a division.');
      return;
    }

    const normalizedDivision = division.trim().toUpperCase();

    if (!/^[A-Z0-9_-]{1,20}$/.test(normalizedDivision)) {
      setServerError(
        'Invalid division. Use letters, numbers, hyphens or underscores.'
      );
      return;
    }

    if (!validateSubjectName(subjectName)) {
      setSubjectNameError(
        'Subject name must contain between 2 and 100 characters.'
      );
      return;
    }

    if (!subjectCode.trim()) {
      setServerError('Please enter a subject code.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await api.post('/api/teacher/add-subject', {
        classId,
        division: normalizedDivision,
        selectedSubjectId: selectedSubjectId || null,
        subjectName: subjectName.trim(),
        subjectCode: subjectCode.trim(),
        description: description.trim(),
      });

      setServerSuccess(
        res.data?.message || 'Subject assigned successfully!'
      );

      // Refresh the available subjects.
      try {
        const refresh = await api.get('/api/teacher/add-subject');
        setClasses(refresh.data?.classes || []);
        setAllSubjects(refresh.data?.allSubjects || []);
      } catch {
        // The assignment has already succeeded.
      }

      resetForm();
    } catch (err) {
      setServerError(
        err.response?.data?.error ||
        'Failed to add subject. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const navItems = [
    {
      label: 'Dashboard',
      to: '/teacher/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Add Subject',
      to: '/teacher/add-subject',
      icon: BookOpen,
    },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        title="Teacher Panel"
        navItems={navItems}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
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
              Teacher Panel
            </span>
          </div>

          <Link
            to="/teacher/dashboard"
            className="text-xs font-semibold text-indigo-600"
          >
            Dashboard
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl w-full mx-auto">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Add New Subject
              </h1>

              <p className="text-sm text-slate-500 mt-1">
                Select a class and pick an existing subject or create a new one.
              </p>
            </div>

            <Link
              to="/teacher/dashboard"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm self-start sm:self-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-6 py-5 text-white flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 text-white" />
              </div>

              <div>
                <h2 className="text-lg font-semibold leading-tight">
                  Subject Information
                </h2>

                <p className="text-xs text-indigo-100 mt-0.5">
                  All required fields are marked with an asterisk (*)
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {/* Error Message */}
              {serverError && (
                <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />

                  <div className="flex-1 font-medium">
                    {serverError}
                  </div>

                  <button
                    type="button"
                    onClick={() => setServerError('')}
                    className="text-rose-400 hover:text-rose-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Success Message */}
              {serverSuccess && (
                <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />

                  <div className="flex-1 font-medium">
                    {serverSuccess}
                  </div>

                  <button
                    type="button"
                    onClick={() => setServerSuccess('')}
                    className="text-emerald-400 hover:text-emerald-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {loading ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Loading classes and subjects...
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Class and Existing Subject */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="classId"
                        className="block text-sm font-semibold text-slate-700 mb-2"
                      >
                        Select Class <span className="text-rose-500">*</span>
                      </label>

                      <div className="relative">
                        <select
                          id="classId"
                          value={classId}
                          onChange={handleClassChange}
                          required
                          className="w-full appearance-none px-4 py-3 pr-10 rounded-xl border border-slate-200 bg-slate-50/50 text-sm transition focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15"
                        >
                          <option value="">-- Select a Class --</option>

                          {classes.map((cls) => (
                            <option key={cls.id} value={cls.id}>
                              {cls.className} ({cls.classCode})
                            </option>
                          ))}
                        </select>

                        <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="selectedSubjectId"
                        className="block text-sm font-semibold text-slate-700 mb-2"
                      >
                        Select Existing Subject
                      </label>

                      <div className="relative">
                        <select
                          id="selectedSubjectId"
                          value={selectedSubjectId}
                          onChange={handleExistingSubjectChange}
                          disabled={!classId || filteredSubjects.length === 0}
                          className="w-full appearance-none px-4 py-3 pr-10 rounded-xl border border-slate-200 bg-slate-50/50 text-sm transition focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {!classId ? (
                            <option value="">
                              -- Select a class first --
                            </option>
                          ) : filteredSubjects.length === 0 ? (
                            <option value="">
                              -- No subjects for this class yet --
                            </option>
                          ) : (
                            <>
                              <option value="">
                                -- Create a new subject --
                              </option>

                              {filteredSubjects.map((subject) => (
                                <option key={subject.id} value={subject.id}>
                                  {subject.subjectName} ({subject.subjectCode})
                                </option>
                              ))}
                            </>
                          )}
                        </select>

                        <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                      </div>

                      <p className="mt-1.5 text-xs text-slate-500">
                        Existing subjects are reused, not duplicated.
                      </p>
                    </div>
                  </div>

                  {/* Division */}
                  <div>
                    <label
                      htmlFor="division"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Select Division <span className="text-rose-500">*</span>
                    </label>

                    <input
                      id="division"
                      type="text"
                      value={division}
                      onChange={(e) =>
                        setDivision(e.target.value.toUpperCase())
                      }
                      placeholder="Example: A"
                      maxLength={20}
                      required
                      disabled={!classId}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm transition focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60"
                    />

                    <p className="mt-1.5 text-xs text-slate-500">
                      Enter the division for this subject, such as A, B, or C.
                    </p>
                  </div>

                  {/* Subject Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="subjectName"
                        className="block text-sm font-semibold text-slate-700 mb-2"
                      >
                        Subject Name <span className="text-rose-500">*</span>
                      </label>

                      <input
                        id="subjectName"
                        type="text"
                        value={subjectName}
                        onChange={(e) => {
                          const value = e.target.value;
                          setSubjectName(value);

                          setSubjectNameError(
                            value.trim() && !validateSubjectName(value)
                              ? 'Subject name must contain between 2 and 100 characters.'
                              : ''
                          );
                        }}
                        readOnly={Boolean(selectedSubjectId)}
                        placeholder="e.g., Data Structures"
                        required
                        maxLength={100}
                        className={`w-full px-4 py-3 rounded-xl border text-sm transition focus:outline-none focus:ring-4 ${
                          selectedSubjectId
                            ? 'bg-slate-100 border-slate-200 cursor-not-allowed'
                            : 'bg-slate-50/50 border-slate-200 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500/15'
                        } ${
                          subjectNameError
                            ? 'border-rose-400 bg-rose-50/40'
                            : ''
                        }`}
                      />

                      {subjectNameError && (
                        <p className="mt-2 text-xs font-medium text-rose-600 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{subjectNameError}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="subjectCode"
                        className="block text-sm font-semibold text-slate-700 mb-2"
                      >
                        Subject Code <span className="text-rose-500">*</span>
                      </label>

                      <input
                        id="subjectCode"
                        type="text"
                        value={subjectCode}
                        onChange={(e) => setSubjectCode(e.target.value)}
                        readOnly={Boolean(selectedSubjectId)}
                        placeholder="e.g., CS202"
                        required
                        maxLength={50}
                        className={`w-full px-4 py-3 rounded-xl border border-slate-200 text-sm transition focus:outline-none focus:ring-4 ${
                          selectedSubjectId
                            ? 'bg-slate-100 cursor-not-allowed'
                            : 'bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500/15'
                        }`}
                      />

                      <p className="mt-1.5 text-xs text-slate-500">
                        Subject code identifies the subject in the system.
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label
                      htmlFor="description"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Description
                    </label>

                    <textarea
                      id="description"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      readOnly={Boolean(selectedSubjectId)}
                      placeholder="Optional description or syllabus notes..."
                      className={`w-full px-4 py-3 rounded-xl border border-slate-200 text-sm transition focus:outline-none focus:ring-4 resize-y ${
                        selectedSubjectId
                          ? 'bg-slate-100 cursor-not-allowed'
                          : 'bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500/15'
                      }`}
                    />
                  </div>

                  {/* Information */}
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs sm:text-sm">
                    <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />

                    <div>
                      <strong>Note:</strong> This subject will be assigned to
                      you for the selected class and division. Existing
                      subjects will be reused. Students will use the subject
                      QR code to mark their attendance.
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                    <Link
                      to="/teacher/dashboard"
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                      Cancel
                    </Link>

                    <button
                      type="submit"
                      disabled={
                        submitting ||
                        Boolean(subjectNameError) ||
                        loading
                      }
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-600/25 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 disabled:cursor-not-allowed transition"
                    >
                      <BookOpen className="w-4 h-4" />

                      <span>
                        {submitting
                          ? 'Assigning Subject...'
                          : 'Add Subject'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
