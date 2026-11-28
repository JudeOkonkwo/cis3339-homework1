// Instant form checks. The backend applies the same rules and has the final say.
const STUDENT_ID = /^\d{1,20}$/;
const PHONE = /^(?=(?:\D*\d){7,15}\D*$)\+?[\d\s().-]+$/;
const ZIP = /^\d{5}(-\d{4})?$/;
const COURSE_ID = /^[A-Z0-9][A-Z0-9 ._-]{0,19}$/;

// Drops the fields that passed, leaving only error messages.
function onlyErrors(results) {
  return Object.fromEntries(Object.entries(results).filter(([, message]) => message));
}

function check(value, requiredMessage, pattern, formatMessage) {
  const text = value.trim();
  if (!text) return requiredMessage;
  if (pattern && !pattern.test(text)) return formatMessage;
  return '';
}

export function validateStudent({ name, studentId, phone, zip }) {
  return onlyErrors({
    name: check(name, 'Name is required.'),
    studentId: check(studentId, 'Student ID is required.', STUDENT_ID, 'Student ID must contain only digits (20 at most).'),
    phone: check(phone, 'Phone number is required.', PHONE, 'Enter a valid phone number, such as 555-1234 or 555-123-4567.'),
    zip: check(zip, 'ZIP code is required.', ZIP, 'Enter a 5-digit ZIP code (or ZIP+4, such as 77004-1234).'),
  });
}

export function validateCourse({ courseId, name }) {
  return onlyErrors({
    courseId: check(
      courseId.replace(/\s+/g, ' ').toUpperCase(),
      'Course ID is required.',
      COURSE_ID,
      'Course ID must start with a letter or number and use up to 20 letters, numbers, spaces, dots, dashes, or underscores.',
    ),
    name: check(name, 'Course name is required.'),
  });
}

export function validateSearch({ name }) {
  return onlyErrors({ name: check(name, 'Enter a student name to search.') });
}

export function validateEnrollment({ studentId, courseId }) {
  return onlyErrors({
    studentId: studentId ? '' : 'Select a student.',
    courseId: courseId ? '' : 'Select a course.',
  });
}

export function validateRoster({ courseId }) {
  return onlyErrors({ courseId: courseId ? '' : 'Select a course.' });
}
