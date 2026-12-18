import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus, Eye, EyeOff, Info, CheckCircle, AlertCircle,
  Camera, Upload
} from 'lucide-react';
import api from '../../api/axios';

export default function Register() {
  const navigate = useNavigate();

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
 const [parentEmail, setParentEmail] = useState('');

const [zprn, setZprn] = useState('');
const [department, setDepartment] = useState('');
const [admissionAcademicYear, setAdmissionAcademicYear] = useState('');
const [requestedStudyYear, setRequestedStudyYear] = useState('');
const [requestedDivision, setRequestedDivision] = useState('');

const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const [profileImage, setProfileImage] = useState(null);
  const [profilePreview, setProfilePreview] = useState('');

  const [faceImage, setFaceImage] = useState(null);
  const [facePreview, setFacePreview] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const [errors, setErrors] = useState({
    username: '',
    fullName: '',
    parentEmail: '',
    password: '',
  });

  const [serverError, setServerError] = useState('');
  const [serverSuccess, setServerSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      if (profilePreview) URL.revokeObjectURL(profilePreview);
      if (facePreview) URL.revokeObjectURL(facePreview);
    };
  }, [profilePreview, facePreview]);

  const validateUsername = (val) => /^[a-zA-Z0-9_.-]{3,50}$/.test(val.trim());

  const validateFullName = (val) => {
    const trimmed = val.trim();
    const words = trimmed.split(/\s+/);

    return (
      trimmed.length >= 3 &&
      trimmed.length <= 50 &&
      /^[a-zA-Z\s]+$/.test(trimmed) &&
      words.length >= 2 &&
      words.every(w => w.length > 0)
    );
  };

  const validateParentEmail = (val) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const pwdChecks = {
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };

  const validatePassword = (val) =>
    /[A-Z]/.test(val) &&
    /[a-z]/.test(val) &&
    /[0-9]/.test(val) &&
    /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(val);

  // Profile image upload
  const handleProfileImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setCameraError('Please upload a JPG, PNG, or WEBP profile image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setCameraError('Profile image must not exceed 5 MB.');
      e.target.value = '';
      return;
    }

    setProfileImage(file);
    setProfilePreview(URL.createObjectURL(file));
    setCameraError('');
  };

  // Start webcam
 const startCamera = async () => {
  try {
    setCameraError('');

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user' },
      audio: false
    });

    streamRef.current = stream;
    setCameraActive(true);

  } catch (error) {
    console.error('Camera error:', error);
    setCameraError('Unable to access camera. Please check camera permissions.');
  }
};

useEffect(() => {
  if (cameraActive && videoRef.current && streamRef.current) {
    videoRef.current.srcObject = streamRef.current;
    videoRef.current.play().catch(error => {
      console.error('Video playback error:', error);
    });
  }
}, [cameraActive]);

  // Stop webcam
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
  };

  // Capture face image
  const captureFace = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth) {
      setCameraError('Camera is not ready. Please try again.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(blob => {
      if (!blob) {
        setCameraError('Unable to capture image. Please try again.');
        return;
      }

      const file = new File([blob], 'face.jpg', {
        type: 'image/jpeg',
      });

      setFaceImage(file);
      setFacePreview(URL.createObjectURL(file));
      stopCamera();
      setCameraError('');
    }, 'image/jpeg', 0.9);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setServerError('');
    setServerSuccess('');
    setCameraError('');

    const nextErrors = {
      username: !validateUsername(username)
        ? 'Username must be 3-50 characters (letters, numbers, _, ., -).'
        : '',
      fullName: !validateFullName(fullName)
        ? 'Full name must be letters only, at least 2 words, max 50 characters.'
        : '',
      parentEmail: !validateParentEmail(parentEmail)
        ? "Please enter a valid parent's email address."
        : '',
      password: !validatePassword(password)
        ? 'Password must contain uppercase, lowercase, number, and special character.'
        : '',
    };

    setErrors(nextErrors);

    if (
      nextErrors.username ||
      nextErrors.fullName ||
      nextErrors.parentEmail ||
      nextErrors.password
    ) {
      return;
    }

    if (!profileImage) {
      setCameraError('Please upload your profile photo.');
      return;
    }

    if (!faceImage) {
      setCameraError('Please capture your face using the camera.');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();

      formData.append('username', username.trim());
      formData.append('email', email.trim());
      formData.append('fullName', fullName.trim());
      formData.append('parentEmail', parentEmail.trim());
      formData.append('password', password);

      formData.append('zprn', zprn.trim().toUpperCase());
formData.append('department', department.trim());
formData.append('admissionAcademicYear', admissionAcademicYear.trim());
formData.append('requestedStudyYear', requestedStudyYear);
formData.append('requestedDivision', requestedDivision.trim());

      // Separate images
      formData.append('profileImage', profileImage);
      formData.append('image', faceImage);

      const res = await api.post(
        '/api/auth/register-with-face',
        formData
      );

      const msg = res.data?.message ||
        'Registration successful! Please wait for Admin verification and approval.';

      setServerSuccess(msg);

      setTimeout(() => {
        navigate('/login', { state: { success: msg } });
      }, 1200);

    } catch (err) {
      setServerError(
        err.response?.data?.error ||
        'Registration failed. Please check your details.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const hasErrors = Boolean(
    errors.username ||
    errors.fullName ||
    errors.parentEmail ||
    errors.password
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4 py-8">
      <div className="max-w-xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/10">

        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-6 py-7 text-center text-white">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-white/15 flex items-center justify-center">
            <UserPlus className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold">Student Registration</h1>
          <p className="text-sm text-indigo-100 mt-1">
            Create your student account
          </p>
        </div>

        <div className="p-6 sm:p-8">

          {serverError && (
            <div className="mb-5 flex gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {serverSuccess && (
            <div className="mb-5 flex gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{serverSuccess}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Username and Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Username *
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => {
                    const val = e.target.value;
                    setUsername(val);
                    setErrors(p => ({
                      ...p,
                      username: val.trim() && !validateUsername(val)
                        ? 'Username must be 3-50 characters (letters, numbers, _, ., -).'
                        : '',
                    }));
                  }}
                  placeholder="e.g. sumitpawar"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                />
                {errors.username && (
                  <p className="mt-1 text-xs text-rose-600">{errors.username}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                />
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                maxLength={50}
                value={fullName}
                onChange={e => {
                  const val = e.target.value;
                  setFullName(val);
                  setErrors(p => ({
                    ...p,
                    fullName: val && !validateFullName(val)
                      ? 'Enter at least two words using letters only.'
                      : '',
                  }));
                }}
                placeholder="First Last"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-rose-600">{errors.fullName}</p>
              )}
            </div>

            {/* Parent Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Parent's Email *
              </label>
              <input
                type="email"
                value={parentEmail}
                onChange={e => {
                  const val = e.target.value;
                  setParentEmail(val);
                  setErrors(p => ({
                    ...p,
                    parentEmail: val && !validateParentEmail(val)
                      ? 'Please enter a valid email address.'
                      : '',
                  }));
                }}
                placeholder="parent@example.com"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
              />
              {errors.parentEmail ? (
                <p className="mt-1 text-xs text-rose-600">{errors.parentEmail}</p>
              ) : (
                <p className="mt-1 text-xs text-slate-500">
                  Monthly attendance reports will also be sent to this email.
                </p>
              )}
            </div>

            {/* Academic Details */}
<div className="space-y-4">
  <h3 className="text-sm font-bold text-slate-800 border-b pb-2">
    College & Academic Details
  </h3>

  <div>
    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
      ZPRN *
    </label>
    <input
      type="text"
      value={zprn}
      onChange={e => setZprn(e.target.value.toUpperCase())}
      placeholder="Enter your college ZPRN"
      required
      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
    />
    <p className="mt-1 text-xs text-slate-500">
      Enter your unique college-issued ZPRN. Admin will verify it.
    </p>
  </div>

  <div>
    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
      Department *
    </label>
    <input
      type="text"
      value={department}
      onChange={e => setDepartment(e.target.value)}
      placeholder="e.g. Information Technology"
      required
      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
    />
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
        Admission Academic Year *
      </label>
      <input
        type="text"
        value={admissionAcademicYear}
        onChange={e => setAdmissionAcademicYear(e.target.value)}
        placeholder="e.g. 2024-25"
        required
        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
      />
    </div>

    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
        Current Study Year *
      </label>
      <select
        value={requestedStudyYear}
        onChange={e => setRequestedStudyYear(e.target.value)}
        required
        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
      >
        <option value="">Select Study Year</option>
        <option value="First Year">First Year</option>
        <option value="Second Year">Second Year</option>
        <option value="Third Year">Third Year</option>
        <option value="Final Year">Final Year</option>
      </select>
    </div>
  </div>

  <div>
    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
      Requested Division (Optional)
    </label>
    <input
      type="text"
      value={requestedDivision}
      onChange={e => setRequestedDivision(e.target.value)}
      placeholder="e.g. A"
      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
    />
  </div>

  <p className="text-xs text-slate-500">
    Your academic details will be verified by Admin. Your actual class
    and division will be assigned by Admin after verification.
  </p>
</div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => {
                    const val = e.target.value;
                    setPassword(val);
                    setErrors(p => ({
                      ...p,
                      password: val && !validatePassword(val)
                        ? 'Password must contain uppercase, lowercase, number, and special character.'
                        : '',
                    }));
                  }}
                  placeholder="Create a strong password"
                  required
                  className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute inset-y-0 right-0 px-3.5 flex items-center text-slate-400"
                >
                  {showPassword
                    ? <EyeOff className="w-4 h-4" />
                    : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  { ok: pwdChecks.upper, label: 'Uppercase' },
                  { ok: pwdChecks.lower, label: 'Lowercase' },
                  { ok: pwdChecks.number, label: 'Number' },
                  { ok: pwdChecks.special, label: 'Special char' },
                ].map(rule => (
                  <span
                    key={rule.label}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] border ${
                      rule.ok
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    {rule.ok ? '✓' : '•'} {rule.label}
                  </span>
                ))}
              </div>

              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password}</p>
              )}
            </div>

            {/* Profile Image Upload */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">
                Profile Photo *
              </label>

              <div className="flex items-center gap-4">
                {profilePreview ? (
                  <img
                    src={profilePreview}
                    alt="Profile preview"
                    className="h-24 w-24 rounded-full object-cover border-2 border-gray-300"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center">
                    <UserPlus className="h-8 w-8 text-gray-400" />
                  </div>
                )}

                <div>
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">
                    <Upload className="w-4 h-4" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProfileImageChange}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-2">
                    JPG, PNG or WEBP. Maximum 5 MB.
                  </p>
                </div>
              </div>
            </div>

            {/* Face Registration */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">
                Face Registration *
              </label>

              <p className="text-xs text-slate-500">
                Capture your face using the camera. This will be used for attendance verification.
              </p>

              {cameraActive && (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full max-h-72 rounded-xl bg-black object-cover"
                />
              )}

              {facePreview && !cameraActive && (
                <div className="space-y-2">
                  <img
                    src={facePreview}
                    alt="Captured face"
                    className="w-full max-h-72 rounded-xl object-contain bg-slate-100"
                  />
                  <p className="text-sm text-emerald-600 font-medium">
                    Face image captured successfully.
                  </p>
                </div>
              )}

              {!cameraActive && !facePreview && (
                <div className="w-full h-36 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400">
                  <Camera className="w-8 h-8 mb-2" />
                  <span className="text-sm">Camera preview will appear here</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
                  >
                    <Camera className="w-4 h-4" />
                    {faceImage ? 'Retake Face' : 'Start Camera'}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={captureFace}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                    >
                      <Camera className="w-4 h-4" />
                      Capture Face
                    </button>

                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-sm"
                    >
                      Stop Camera
                    </button>
                  </>
                )}
              </div>
            </div>

            {cameraError && (
              <div className="flex gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                {cameraError}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || hasErrors || cameraActive}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold shadow-md hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'Creating Account...' : 'Register'}</span>
            </button>
          </form>

          <div className="mt-5 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Sign In
            </Link>
          </div>

          <div className="mt-5 flex items-start gap-3 p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs">
            <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <span>
              <strong>Note:</strong> Your ZPRN and academic details will be verified by Admin. Your actual class will be assigned after verification.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
