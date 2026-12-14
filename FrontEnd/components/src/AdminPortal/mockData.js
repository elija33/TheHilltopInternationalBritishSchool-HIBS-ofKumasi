// Mock data for the admin dashboard demo. Ties into the same families and
// classes already used in the Student, Parent and Teacher portals — e.g. the
// two "Absent" marks seeded there (Kwame's Science mid-term, Ama's Social
// Studies mid-term) show up here as the pending correction requests a
// teacher would actually file to fix them.

export const admin = { name: "School Office", email: "office@hibs.edu.gh" };

// Headmasters oversee a set of classes (e.g. one over JHS 1-3, another over
// Primary 1-6) — reusing the two real Head of School / Headmistress figures
// already listed on the public Board of Directors page, split by level to
// demonstrate segmented oversight.
export const headmasters = [
  {
    id: "hm1",
    name: "Mr Patrick Kwesi Essiam",
    title: "Head of School & Head of Boarding",
    email: "p.essiam@hibs.edu.gh",
    phone: "+233 24 000 1111",
    bio: "Head of School, HIBS & Head of Boarding. Member, Board of Directors, The Hilltop School.",
    classes: ["JHS 1A", "JHS 2A", "JHS 2B"],
  },
  {
    id: "hm2",
    name: "Madam Paulina Agyekum",
    title: "Headmistress",
    email: "p.agyekum@hibs.edu.gh",
    phone: "+233 24 000 2222",
    bio: "Headmistress, The Hilltop Sch. Member, Board of Directors, The Hilltop School.",
    classes: ["Primary 5"],
  },
];

// Which classes already have a headmaster — same "one owner per class"
// pattern as assignmentAvailability() for teachers, so the UI can disable
// classes another headmaster already oversees instead of silently allowing
// two headmasters to claim the same class.
export const headmasterClassAvailability = (excludeId = null) => {
  const taken = new Set();
  headmasters
    .filter((hm) => hm.id !== excludeId)
    .forEach((hm) => hm.classes.forEach((c) => taken.add(c)));
  return { isClassTaken: (c) => taken.has(c) };
};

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

// Sub-admins can only create/view Students and Parents — see
// SubAdminPortal/. Access is controlled here: only ACTIVE sub-admins can log
// in, and the School Office can revoke access at any time by flipping this.
export const subAdmins = [
  {
    id: "sa1",
    name: "Linda Owusu",
    email: "l.owusu@hibs.edu.gh",
    status: "ACTIVE",
    createdAt: "2026-02-10",
  },
];

// Accountants post tuition charges that flow straight to the Parent Portal
// — see AccountantPortal/tuitionStore.js. Only the School Office (Admin) can
// create an accountant account or grant/revoke their dashboard access; there
// is no Sub Admin equivalent page for this, unlike Sub Admins/Teachers.
export const accountants = [
  {
    id: "ac1",
    name: "Kwaku Anane",
    email: "k.anane@hibs.edu.gh",
    status: "ACTIVE",
    createdAt: "2026-03-01",
  },
];

// A school-wide default. A real deployment should ship this OFF; it's
// turned on here only for the demo, same as in the parent portal's mock data.
export const arrearsPolicyEnabled = true;
export const arrearsMessage =
  "Your child's report card is on hold until the outstanding balance is settled. This does not affect their class placement or daily lessons. Please contact the school office to arrange payment or a payment plan.";

export const classRankingsEnabled = false;

export const subjectPublishing = [
  { id: "jhs2b-math", class: "JHS 2B", subject: "Mathematics", published: true },
  {
    id: "jhs2b-eng",
    class: "JHS 2B",
    subject: "English Language",
    published: false,
    expected: "2026-10-20",
  },
  { id: "jhs2b-sci", class: "JHS 2B", subject: "Integrated Science", published: true },
  { id: "jhs2b-socstud", class: "JHS 2B", subject: "Social Studies", published: true },
  { id: "jhs2b-fr", class: "JHS 2B", subject: "French", published: true },
  {
    id: "p5-eng",
    class: "Primary 5",
    subject: "English Language",
    published: false,
    expected: "2026-10-20",
  },
  { id: "p5-sci", class: "Primary 5", subject: "Integrated Science", published: true },
];

export const pendingCorrections = [
  {
    id: "gc-1",
    student: "Kwame Mensah Owusu",
    class: "Primary 5",
    subject: "Integrated Science",
    assessment: "Mid-Term Exam",
    currentValue: "Absent",
    requestedValue: "58/100",
    requestedBy: "Mr. Yaw Boateng",
    reason:
      "Student was marked absent in error; an approved makeup exam was taken and graded on 22 Sept 2026.",
  },
  {
    id: "gc-2",
    student: "Ama Serwaa Owusu",
    class: "JHS 2B",
    subject: "Social Studies",
    assessment: "Mid-Term Exam",
    currentValue: "Absent",
    requestedValue: "62/100",
    requestedBy: "Ms. Efua Asante",
    reason:
      "Excused-absence documentation was submitted late; a makeup assessment mark is now available.",
  },
];

export const announcements = [
  {
    id: "a1",
    audience: "school",
    title: "Founder's Day — Monday 24 August",
    body: "School will be closed for Founder's Day. Boarding students remain on campus.",
    date: "2026-08-18",
  },
  {
    id: "a2",
    audience: "class",
    class: "JHS 2B",
    title: "Science project due",
    body: "Bring your ecosystem project models to class on Friday.",
    date: "2026-09-15",
  },
  {
    id: "a3",
    audience: "class",
    class: "JHS 2B",
    title: "Inter-house sports trials",
    body: "Trials for the inter-house athletics meet start next week after classes.",
    date: "2026-09-18",
  },
  {
    id: "a4",
    audience: "parents_fees",
    class: "JHS 2B",
    title: "Term 1 fee balance reminder",
    body: "A reminder is available in the parent portal regarding outstanding balances.",
    date: "2026-09-10",
  },
  {
    id: "k1",
    audience: "class",
    class: "Primary 5",
    title: "Primary 5 field trip",
    body: "Permission slips for the farm visit are due back by Thursday.",
    date: "2026-09-16",
  },
  // Below: audience "main_page" is what the public homepage reads — each
  // carries the optional fields the homepage cards use (category, image,
  // pinned) that the other audiences don't need.
  {
    id: "mp2",
    audience: "main_page",
    urgent: false,
    category: "Admissions",
    pinned: true,
    image: null,
    title: "Admissions now open for the 2027 academic year",
    body: "Applications for Creche through A Level are now open. Book a school visit or start your application online.",
    date: "2026-10-14",
  },
  {
    id: "mp3",
    audience: "main_page",
    urgent: false,
    category: "Academics",
    pinned: false,
    image: null,
    title: "Mid-term reports available on the portal",
    body: "Term 1 mid-term reports have been published and are available for parents and students to view.",
    date: "2026-10-10",
  },
  {
    id: "mp4",
    audience: "main_page",
    urgent: false,
    category: "Events",
    pinned: false,
    image: null,
    title: "Inter-house sports day highlights",
    body: "Photos and results from this year's inter-house athletics meet are now up in the media gallery.",
    date: "2026-10-06",
  },
];
