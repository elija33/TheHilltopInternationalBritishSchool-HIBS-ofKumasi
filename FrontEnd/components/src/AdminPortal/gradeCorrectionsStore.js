// Requests from a teacher to correct an already-recorded mark (e.g. an
// Absent that should now be a real score, once a makeup exam is graded).
// Distinct from gradeSubmissions.js (a brand-new end-of-term submission
// awaiting Headmaster approval) — this is about amending something
// already on the record. localStorage-backed, same tier as
// gradeSubmissions.js (not yet the new Postgres backend, but genuinely
// persists and takes effect — unlike the previous version of this screen,
// which only mutated local React state and never touched a real mark).
import { students } from "./mockData";
import { children as parentChildren } from "../ParentPortal/mockData";
import { mergeAssessmentsIntoRecord, getStudentRecord } from "../StudentPortal/studentRecords";

const STORAGE_KEY = "hibs_grade_corrections";

const SEED_CORRECTIONS = [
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

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to the seed below.
  }
  return SEED_CORRECTIONS;
};

export const pendingCorrections = load();

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pendingCorrections));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

// "58/100" -> { value: 58, max: 100 }. Falls back to treating the whole
// string as the value with no max if it doesn't parse (e.g. "Excused").
const parseRequestedValue = (requestedValue) => {
  const match = /^(\d+)\s*\/\s*(\d+)$/.exec((requestedValue || "").trim());
  if (!match) return { value: null, max: null };
  return { value: Number(match[1]), max: Number(match[2]) };
};

// Mirrors gradeSubmissions.js's private publishEntryToPortals — updates
// the real student record and the matching Parent Portal child, same as
// an approved submission would.
const applyCorrection = (correction) => {
  const record = getStudentRecord(correction.student);
  const existingSubject = record.subjects.find((s) => s.name === correction.subject);
  const existingAssessment = existingSubject?.assessments.find((a) => a.name === correction.assessment);

  const { value, max } = parseRequestedValue(correction.requestedValue);
  const assessment = {
    name: correction.assessment,
    weight: existingAssessment?.weight ?? 40,
    max: max ?? existingAssessment?.max ?? 100,
    value,
    status: value === null ? "NOT_ASSESSED" : "SCORED",
  };

  const isRealActiveStudent = students.some((s) => s.name === correction.student && s.status === "active");
  if (isRealActiveStudent) {
    mergeAssessmentsIntoRecord(correction.student, correction.subject, correction.requestedBy, [assessment]);
  }

  const child = parentChildren.find((c) => c.name === correction.student && c.status === "active");
  if (child) {
    const subject = child.subjects.find((s) => s.name === correction.subject);
    if (subject) {
      subject.published = true;
      const idx = subject.assessments.findIndex((a) => a.name === assessment.name);
      if (idx !== -1) subject.assessments[idx] = { ...assessment };
      else subject.assessments.push({ ...assessment });
    } else {
      child.subjects.push({
        id: correction.subject.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: correction.subject,
        teacher: correction.requestedBy,
        published: true,
        assessments: [{ ...assessment }],
      });
    }
  }
};

export const resolveCorrection = (correction, approverName) => {
  applyCorrection(correction, approverName);
  const idx = pendingCorrections.findIndex((c) => c.id === correction.id);
  if (idx !== -1) pendingCorrections.splice(idx, 1);
  persist();
};

export const rejectCorrection = (correction) => {
  const idx = pendingCorrections.findIndex((c) => c.id === correction.id);
  if (idx !== -1) pendingCorrections.splice(idx, 1);
  persist();
};

export const subscribeToGradeCorrections = (callback) => {
  const handler = (e) => {
    if (e.key !== STORAGE_KEY) return;
    const next = load();
    pendingCorrections.length = 0;
    pendingCorrections.push(...next);
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};
