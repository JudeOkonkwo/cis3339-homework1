// Every HTTP request to the Express backend goes through this file.
const TIMEOUT_MS = 15000;
const UNREACHABLE = 'Cannot reach the server. Make sure the backend is running, then try again.';

export class ApiError extends Error {
  constructor(message, { status = 0, fields = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new ApiError(UNREACHABLE);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const fallback = response.status >= 500 ? UNREACHABLE : `The request failed (${response.status}).`;
    throw new ApiError(data?.error ?? fallback, { status: response.status, fields: data?.fields });
  }
  if (data === null) {
    throw new ApiError('The server sent an unexpected response.', { status: response.status });
  }
  return data;
}

const encode = encodeURIComponent;

export const api = {
  listStudents: (name = '') => request(name ? `/students?name=${encode(name)}` : '/students'),
  createStudent: (student) => request('/students', { method: 'POST', body: student }),
  deleteStudent: (studentId) => request(`/students/${encode(studentId)}`, { method: 'DELETE' }),

  listCourses: () => request('/courses'),
  createCourse: (course) => request('/courses', { method: 'POST', body: course }),
  deleteCourse: (courseId) => request(`/courses/${encode(courseId)}`, { method: 'DELETE' }),
  courseRoster: (courseId) => request(`/courses/${encode(courseId)}/students`),

  createEnrollment: (studentId, courseId) =>
    request('/enrollments', { method: 'POST', body: { studentId, courseId } }),
};
