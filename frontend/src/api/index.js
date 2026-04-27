import axios from 'axios';

const api = axios.create({
  withCredentials: true,   // send PHP session cookie
  headers: { 'Content-Type': 'application/json' },
});

// ── Auth ──────────────────────────────────────────────────────────────────────
export const login  = (email, password) => api.post('/api/login.php',  { email, password });
export const logout = ()                => api.post('/api/logout.php', {});

// ── Students list ─────────────────────────────────────────────────────────────
export const getStudents = (page = 1, search = '', limit = 25) =>
  api.get('/api/students.php', { params: { page, search, limit } });

// ── Single student ────────────────────────────────────────────────────────────
export const getStudent    = (id)   => api.get('/api/student.php',  { params: { id } });
export const updateStudent = (data) => api.put('/api/student.php',  data);

// ── Excel upload ──────────────────────────────────────────────────────────────
export const uploadExcel = (file) => {
  const form = new FormData();
  form.append('excel', file);
  return api.post('/api/upload_excel.php', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// ── Photo upload ──────────────────────────────────────────────────────────────
export const uploadPhoto = (studentId, file) => {
  const form = new FormData();
  form.append('student_id', studentId);
  form.append('photo', file);
  return api.post('/api/upload_photo.php', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
