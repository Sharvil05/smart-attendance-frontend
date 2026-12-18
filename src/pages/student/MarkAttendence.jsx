import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MarkAttendance() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/student/mark-attendance-qr', { replace: true });
  }, [navigate]);

  return null;
}