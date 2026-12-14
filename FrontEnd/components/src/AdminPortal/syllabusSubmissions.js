// End-of-term syllabus submissions, filed by a subject teacher and sitting
// here untouched until a Headmaster who oversees that class approves them —
// same queue-until-approved shape as gradeSubmissions.js. A syllabus is not
// visible to anyone until someone with authority over that class has signed
// off on it, and once submitted a teacher can't silently change it — only
// resubmit after a rejection.
//
// localStorage-backed (same reason as every other store here) so a
// submission survives a reload between a teacher submitting it and a
// headmaster approving it.
import { students } from "./mockData";
import { children as parentChildren } from "../ParentPortal/mockData";
import { mergeSyllabusIntoRecord } from "../StudentPortal/studentRecords";

const STORAGE_KEY = "hibs_syllabus_submissions";

const SEED_SUBMISSIONS = [
  {
    id: "ssub-1",
    class: "JHS 2B",
    subject: "Integrated Science",
    teacherId: "t3",
    teacherName: "Mr. Yaw Boateng",
    content:
      "Term 1 covers ecosystems, forces and simple machines. An ecosystem project (models due mid-term) anchors the practical component, alongside weekly lab write-ups.",
    submittedAt: "2026-10-05",
    status: "PENDING",
    decidedBy: null,
    decidedAt: null,
    rejectionNote: null,
  },
  {
    id: "ssub-2",
    class: "Primary 5",
    subject: "English Language",
    teacherId: "t2",
    teacherName: "Mrs. Adjoa Mensah",
    content:
      "Term 1 focuses on narrative writing, comprehension strategies, and building a weekly vocabulary list through guided reading.",
    submittedAt: "2026-10-06",
    status: "PENDING",
    decidedBy: null,
    decidedAt: null,
    rejectionNote: null,
  },
];

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to the seed list.
  }
  return SEED_SUBMISSIONS;
};

export const syllabusSubmissions = load();

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(syllabusSubmissions));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

export const nextSyllabusSubmissionId = () => `ssub-${Date.now()}`;

export const addSyllabusSubmission = (submission) => {
  syllabusSubmissions.push(submission);
  persist();
};

// A submission is either written content (contentType "text") or an
// uploaded file, already converted to PDF client-side before it ever
// reached this queue (contentType "document", carrying documentDataUrl +
// documentName) — see TeacherPortal/syllabusFile.js. A submission with no
// contentType at all (the seeded demo ones above) is treated as "text",
// the only kind that used to exist.
const mergeIntoSyllabusList = (list, submission) => {
  const isDocument = submission.contentType === "document";
  const existing = list.find((s) => s.subject === submission.subject);
  const fields = {
    subject: submission.subject,
    teacher: submission.teacherName,
    updatedAt: submission.decidedAt,
    type: isDocument ? "document" : "text",
    content: isDocument ? null : submission.content,
    documentDataUrl: isDocument ? submission.documentDataUrl : null,
    documentName: isDocument ? submission.documentName : null,
    expired: false,
  };
  if (existing) {
    Object.assign(existing, fields);
  } else {
    list.push(fields);
  }
};

// Publishes to every real, active student in the matching class (not just
// one hardcoded demo student) and to a parent's matching, still-active
// child — a past student's closed record is never touched, and no other
// classmate's view is ever reached.
const publishSyllabusToPortals = (submission) => {
  students
    .filter((s) => s.status === "active" && s.class === submission.class)
    .forEach((s) => mergeSyllabusIntoRecord(s.name, submission));

  parentChildren
    .filter((c) => c.status === "active" && c.class === submission.class)
    .forEach((c) => {
      if (!c.syllabus) c.syllabus = [];
      mergeIntoSyllabusList(c.syllabus, submission);
    });
};

export const approveSyllabusSubmission = (submission, approverName) => {
  submission.status = "APPROVED";
  submission.decidedBy = approverName;
  submission.decidedAt = new Date().toISOString().split("T")[0];
  publishSyllabusToPortals(submission);
  persist();
};

export const rejectSyllabusSubmission = (submission, approverName, note) => {
  submission.status = "REJECTED";
  submission.decidedBy = approverName;
  submission.decidedAt = new Date().toISOString().split("T")[0];
  submission.rejectionNote = note || null;
  persist();
};
