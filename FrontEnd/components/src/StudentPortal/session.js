// There's no real backend/auth in this demo, so "who is logged in" is just
// remembered in localStorage between the login page and the dashboard.
// Keyed by name, not id — unlike teacher/headmaster/accountant records,
// a seed student has no `id` field at all (only ones created through the
// New Student wizard do), but every student always has a name.
const KEY = "hibs_logged_in_student_name";

export const setLoggedInStudentName = (name) => {
  try {
    localStorage.setItem(KEY, name);
  } catch {
    // ignore — e.g. private browsing with storage disabled
  }
};

export const getLoggedInStudentName = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const clearLoggedInStudentName = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};
