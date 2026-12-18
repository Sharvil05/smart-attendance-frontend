const TOKEN_KEY = 'smart_attendance_token';
const USER_KEY = 'smart_attendance_user';

export function setAuthSession(data) {
  if (!data) return;
  if (data.token) {
    localStorage.setItem(TOKEN_KEY, data.token);
  }
  const user = {
    userId: data.userId || null,
    username: data.username || null,
    fullName: data.fullName || null,
    role: data.role || null,
    approved: data.approved !== false,
  };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getAuthUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
