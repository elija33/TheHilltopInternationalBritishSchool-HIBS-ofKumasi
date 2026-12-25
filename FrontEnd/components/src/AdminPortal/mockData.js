// Mock data for the admin dashboard demo. Ties into the same families and
// classes already used in the Student, Parent and Teacher portals — e.g. the
// two "Absent" marks seeded there (Kwame's Science mid-term, Ama's Social
// Studies mid-term) show up here as the pending correction requests a
// teacher would actually file to fix them.

export const admin = { name: "School Office", email: "office@hibs.edu.gh" };

export const currentTerm = {
  id: "term-1-2026",
  label: "Term 1, 2026/2027",
  publishedAt: null, // whole-term publish is not used — see subjectPublishing
};

// localStorage-backed (same reason as every other store here) so a student
// created on one tab/page — e.g. the Admin Portal's New Student wizard —
// is still there after a reload and shows up on other tabs (Accountant
// Students, dashboards, class rosters, etc.) once they pick up the change.
// No seed data: the student list starts empty — every student comes from
// the New Student wizard, not a hardcoded demo roster.
const STUDENTS_STORAGE_KEY = "hibs_students";

const loadStudents = () => {
  try {
    const raw = localStorage.getItem(STUDENTS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to an empty list.
  }
  return [];
};

export const students = loadStudents();

const persistStudents = () => {
  try {
    localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

// One-time cleanup: a browser that already had students saved from before
// the seed list was removed may still be carrying those old demo entries.
// Every real student (created through the New Student wizard) always has
// a generated Student ID — the old seed entries never did — so that's
// what distinguishes them.
if (students.some((s) => !s.id)) {
  const kept = students.filter((s) => s.id);
  students.length = 0;
  students.push(...kept);
  persistStudents();
}

export const addStudent = (student) => {
  students.push({
    enrolledAt: new Date().toISOString().split("T")[0],
    ...student,
  });
  persistStudents();
};

export const subscribeToStudents = (callback) => {
  const handler = (e) => {
    if (e.key !== STUDENTS_STORAGE_KEY) return;
    const next = loadStudents();
    students.length = 0;
    students.push(...next);
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};

const STUDENT_ID_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const randomCandidateStudentId = () => {
  const letter = STUDENT_ID_LETTERS[Math.floor(Math.random() * STUDENT_ID_LETTERS.length)];
  // Zero-padded so a small random number (e.g. 123) still yields a full
  // 7-digit string ("0000123") instead of a too-short ID.
  const digits = Math.floor(Math.random() * 10_000_000)
    .toString()
    .padStart(7, "0");
  return `${letter}${digits}`;
};

// 1 letter + 7 digits = 260,000,000 possible IDs, so a collision against a
// school's worth of students is astronomically unlikely — but it's checked
// for anyway, with a capped retry loop rather than an infinite one in case
// something upstream is badly wrong (e.g. this ever got called with a
// pre-filled list of millions of taken IDs).
export const generateStudentId = (existingStudents = students) => {
  const taken = new Set(existingStudents.map((s) => s.id).filter(Boolean));
  for (let attempt = 0; attempt < 100; attempt++) {
    const candidate = randomCandidateStudentId();
    if (!taken.has(candidate)) return candidate;
  }
  throw new Error("Couldn't generate a unique student ID — please try again.");
};

export const teachers = [
  { name: "Mr. Kwabena Owusu", subject: "Mathematics", email: "k.owusu@hibs.edu.gh" },
  { name: "Mrs. Adjoa Mensah", subject: "English Language", email: "a.mensah@hibs.edu.gh" },
  { name: "Mr. Yaw Boateng", subject: "Integrated Science", email: "y.boateng@hibs.edu.gh" },
  { name: "Ms. Efua Asante", subject: "Social Studies", email: "e.asante@hibs.edu.gh" },
  { name: "Mme. Akosua Darko", subject: "French", email: "a.darko@hibs.edu.gh" },
];

// localStorage-backed (same reason as students above) so a parent added
// here is still there after a reload and shows up on other tabs. No seed
// data — every parent comes from the form on this page, linked to real
// students created through the New Student wizard.
const PARENTS_STORAGE_KEY = "hibs_parents";

const loadParents = () => {
  try {
    const raw = localStorage.getItem(PARENTS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to an empty list.
  }
  return [];
};

export const parents = loadParents();

const persistParents = () => {
  try {
    localStorage.setItem(PARENTS_STORAGE_KEY, JSON.stringify(parents));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

export const addParent = (parent) => {
  parents.push(parent);
  persistParents();
};

export const subscribeToParents = (callback) => {
  const handler = (e) => {
    if (e.key !== PARENTS_STORAGE_KEY) return;
    const next = loadParents();
    parents.length = 0;
    parents.push(...next);
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};

