// Mock data for the admin dashboard demo. Ties into the same families and
// classes already used in the Student, Parent and Teacher portals — e.g. the
// two "Absent" marks seeded there (Kwame's Science mid-term, Ama's Social
// Studies mid-term) show up here as the pending correction requests a
// teacher would actually file to fix them.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost } from "../apiClient.js";

export const admin = { name: "School Office", email: "office@hibs.edu.gh" };

export const currentTerm = {
  id: "term-1-2026",
  label: "Term 1, 2026/2027",
  publishedAt: null, // whole-term publish is not used — see subjectPublishing
};

// Backend-backed (see /BackEnd's student table) so a student created on one
// device — e.g. the Admin Portal's New Student wizard — is visible
// everywhere else (Accountant Students, dashboards, class rosters, etc.)
// without depending on the same browser's localStorage. No update/delete
// exists for a student anywhere in the app, so the store only ever adds.
const studentsStore = createRemoteListStore(() => apiGet("/api/students"));

export const students = studentsStore.items;

export const addStudent = async (student) => {
  const created = await apiPost("/api/students", student);
  await studentsStore.hydrate();
  return created;
};

export const subscribeToStudents = (callback) => studentsStore.subscribe(callback);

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

// Backend-backed (see /BackEnd's parent table) for the same cross-device
// reason as students above. No update/delete exists for a parent anywhere
// in the app, so the store only ever adds.
const parentsStore = createRemoteListStore(() => apiGet("/api/parents"));

export const parents = parentsStore.items;

export const addParent = async (parent) => {
  const created = await apiPost("/api/parents", parent);
  await parentsStore.hydrate();
  return created;
};

export const subscribeToParents = (callback) => parentsStore.subscribe(callback);

