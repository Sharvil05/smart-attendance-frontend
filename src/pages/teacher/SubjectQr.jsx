import { useState, useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  QrCode,
  ArrowLeft,
  RefreshCw,
  MapPin,
  Clock,
  Download,
  Share2,
  Info,
  AlertCircle,
} from 'lucide-react';
import api from '../../api/axios';

export default function SubjectQr() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const classId = searchParams.get('classId') || '';
  const division = (searchParams.get('division') || '').trim().toUpperCase();

  const qrWrapperRef = useRef(null);

  const [subject, setSubject] = useState(null);
  const [className, setClassName] = useState('');
  const [classCode, setClassCode] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [qrExpiresAt, setQrExpiresAt] = useState(null);

  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [allowedRadius, setAllowedRadius] = useState(
    [100, 200].includes(Number(searchParams.get('radius'))) ? Number(searchParams.get('radius')) : 100
  );
  const [locationStatus, setLocationStatus] = useState('detecting');
  const [locationText, setLocationText] = useState(
    'Detecting your location...'
  );

  const [generateEnabled, setGenerateEnabled] = useState(false);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Retrieve QR for the exact subject, class and division.
  const fetchQrData = async () => {
    if (!id || !classId || !division) {
      setErrorMsg(
        'Missing subject, class or division. Return to the dashboard and select a valid subject assignment.'
      );
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');

      const res = await api.get(
        `/api/teacher/subjects/${encodeURIComponent(id)}/qr`,
        {
          params: {
            classId,
            division,
          },
        }
      );

      setSubject(res.data?.subject || null);
      setClassName(res.data?.className || '');
      setClassCode(res.data?.classCode || '');
      setQrUrl(res.data?.qrUrl || '');
      setQrExpiresAt(res.data?.qrExpiresAt || null);
      if ([100, 200].includes(Number(res.data?.allowedRadius))) {
        setAllowedRadius(Number(res.data.allowedRadius));
      }
    } catch (err) {
      setQrUrl('');
      setQrExpiresAt(null);
      setErrorMsg(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to load QR code details.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQrData();
  }, [id, classId, division]);

  // Detect teacher GPS. QR generation is disabled if GPS is unavailable.
  useEffect(() => {
    let cancelled = false;

    setGenerateEnabled(false);
    setLocationStatus('detecting');
    setLocationText('Detecting your location...');

    if (!navigator.geolocation) {
      setLocationStatus('warning');
      setLocationText('Geolocation is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (cancelled) return;

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        if (
          !Number.isFinite(lat) ||
          !Number.isFinite(lon) ||
          lat < -90 ||
          lat > 90 ||
          lon < -180 ||
          lon > 180
        ) {
          setLocationStatus('warning');
          setLocationText('Invalid GPS coordinates received.');
          return;
        }

        setLatitude(String(lat));
        setLongitude(String(lon));

        setLocationStatus('ready');
        setLocationText(
          `Location ready: ${lat.toFixed(5)}, ${lon.toFixed(5)}`
        );

        setGenerateEnabled(true);
      },
      (err) => {
        if (cancelled) return;

        setLatitude('');
        setLongitude('');
        setGenerateEnabled(false);
        setLocationStatus('warning');

        const messages = {
          1: 'Location permission denied. Allow location access to generate QR.',
          2: 'Unable to determine your location. Try again.',
          3: 'Location request timed out. Try again.',
        };

        setLocationText(
          messages[err.code] || 'Unable to access your location.'
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );

    return () => {
      cancelled = true;
    };
  }, []);


const handleGenerateQr = async () => {
  if (!classId || !division || !id) {
    setErrorMsg('Subject, class and division are required.');
    return;
  }

  if (!latitude || !longitude || !generateEnabled) {
    setErrorMsg(
      'Teacher location is required. Please enable GPS and try again.'
    );
    return;
  }

  if (![100, 200].includes(allowedRadius)) {
    setErrorMsg('Invalid geofence radius. Select 100 or 200 metres.');
    return;
  }

  try {
    setGenerating(true);
    setErrorMsg('');

    const res = await api.post(
      `/api/teacher/subjects/${encodeURIComponent(id)}/generate-qr`,
      {
        classId,
        division,
        teacherLatitude: Number(latitude),
        teacherLongitude: Number(longitude),
        allowedRadius,
      }
    );

    setSubject(res.data?.subject || subject);
    setQrUrl(res.data?.qrUrl || '');
    setQrExpiresAt(res.data?.qrExpiresAt || null);

    if (!res.data?.qrUrl) {
      setErrorMsg('QR was generated, but the QR URL was not returned.');
    }
  } catch (err) {
    setQrUrl('');
    setQrExpiresAt(null);

    setErrorMsg(
      err.response?.data?.message ||
      err.response?.data?.error ||
      'Failed to generate a new QR code.'
    );
  } finally {
    setGenerating(false);
  }
};


  const handleDownload = () => {
    const canvasEl = qrWrapperRef.current?.querySelector('canvas');

    if (!canvasEl || !qrUrl) {
      window.alert('QR image is not ready yet.');
      return;
    }

    const imageData = canvasEl.toDataURL('image/png');
    const link = document.createElement('a');

    const sanitizedCode = (
      subject?.subjectCode || 'CODE'
    ).replace(/[^a-z0-9_-]/gi, '_');

    link.href = imageData;
    link.download = `attendance-qr-${sanitizedCode}-${division}.png`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleWhatsappShare = () => {
    if (!qrUrl) {
      window.alert('No active QR link available.');
      return;
    }

    const name = subject?.subjectName || 'your subject';
    const code = subject?.subjectCode || 'CODE';
    const classLabel = className ? `${className}${classCode ? ` (${classCode})` : ''}` : classId;

    const message =
      `Attendance QR for ${name} (${code}).\n` +
      `Class: ${classLabel}\n` +
      `Division: ${division}\n` +
      `Open this link to mark attendance: ${qrUrl}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const statusPillStyle = {
    detecting: 'bg-slate-100 text-slate-600 border-slate-200',
    ready: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
  }[locationStatus];

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:py-10">
      <div className="max-w-4xl mx-auto">

        {/* Top Action Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </span>
              <span>QR Attendance</span>
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Generate and share a QR code for your assigned subject.
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <span>
                Class: <strong>{className ? `${className}${classCode ? ` (${classCode})` : ''}` : (classId || 'Not selected')}</strong>
              </span>
              <span>|</span>
              <span>
                Division: <strong>{division || 'Not selected'}</strong>
              </span>
              <span>|</span>
              <label className="inline-flex items-center gap-1.5">
                <span>Radius:</span>
                <select
                  value={allowedRadius}
                  onChange={(e) => setAllowedRadius(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                >
                  <option value={100}>100 metres</option>
                  <option value={200}>200 metres</option>
                </select>
              </label>
            </div>

            <div
              className={`mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium ${statusPillStyle}`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{locationText}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/teacher/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>

            <button
              type="button"
              disabled={!generateEnabled || generating || loading}
              onClick={handleGenerateQr}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-600/25 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <RefreshCw
                className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`}
              />
              <span>
                {generating ? 'Generating...' : 'Generate New QR'}
              </span>
            </button>
          </div>
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Main QR Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden">

          <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-6 py-7 sm:px-8 text-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-semibold uppercase tracking-wider text-indigo-50">
                  Subject Code: {subject?.subjectCode || (loading ? '...' : 'CODE')}
                </span>

                <h2 className="text-2xl font-bold mt-2.5 tracking-tight">
                  {subject?.subjectName || (loading ? 'Loading...' : 'Subject')}
                </h2>

                {subject?.description && (
                  <p className="text-sm text-indigo-100 mt-1">
                    {subject.description}
                  </p>
                )}
              </div>

              {qrExpiresAt && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium text-white self-start md:self-auto">
                  <Clock className="w-4 h-4" />
                  <span>
                    Expires: <strong>{qrExpiresAt}</strong>
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

              {/* QR Canvas */}
              <div className="flex flex-col items-center">
                <div
                  ref={qrWrapperRef}
                  className="p-5 rounded-2xl bg-white border-2 border-indigo-100 shadow-inner"
                >
                  {qrUrl ? (
                    <QRCodeCanvas
                      value={qrUrl}
                      size={220}
                      fgColor="#1e1b4b"
                      bgColor="#ffffff"
                      level="H"
                    />
                  ) : (
                    <div className="w-[220px] h-[220px] flex items-center justify-center text-xs text-slate-400 text-center">
                      {loading
                        ? 'Loading QR...'
                        : 'No active QR code. Generate a new QR code.'}
                    </div>
                  )}
                </div>

                <p className="mt-3 text-xs text-slate-500 text-center">
                  Students must scan this QR code from the assigned class and
                  division.
                </p>
              </div>

              {/* Share & Info */}
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                  <h3 className="text-base font-bold text-slate-900">
                    Share QR Code
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={!qrUrl}
                      onClick={handleDownload}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download QR</span>
                    </button>

                    <button
                      type="button"
                      disabled={!qrUrl}
                      onClick={handleWhatsappShare}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </button>
                  </div>

                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs leading-relaxed">
                    <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <span>
                      This QR code is valid for <strong>2 minutes</strong>.
                      Generate a new code when starting another attendance
                      session. Students must also pass face verification and
                      location checks.
                    </span>
                  </div>

                  {!generateEnabled && (
                    <p className="text-xs text-amber-700">
                      QR generation is disabled until your GPS location is
                      available.
                    </p>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
