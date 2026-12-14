// One academic record per real student (subjects + syllabus), keyed by
// name — the same identifier gradeSubmissions.js/syllabusSubmissions.js
// already use to match a submission to a student. localStorage-backed for
// the same cross-tab/reload reason as every other store in this app.
const STORAGE_KEY = "hibs_student_records";

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to an empty list.
  }
  return [];
};

export const studentRecords = load();

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(studentRecords));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

// Returns the record for a student, creating an empty one on first access
// (a brand-new student with nothing posted yet gets a consistent empty
// shape instead of undefined).
export const getStudentRecord = (studentName) => {
  let record = studentRecords.find((r) => r.studentName === studentName);
  if (!record) {
    record = { studentName, subjects: [], syllabus: [] };
    studentRecords.push(record);
    persist();
  }
  return record;
};

const mergeAssessmentsIntoSubjectList = (subjectList, subjectName, teacherName, assessments) => {
  const existing = subjectList.find((s) => s.name === subjectName);
  if (existing) {
    existing.published = true;
    assessments.forEach((a) => {
      const idx = existing.assessments.findIndex((ea) => ea.name === a.name);
      if (idx !== -1) existing.assessments[idx] = { ...a };
      else existing.assessments.push({ ...a });
    });
  } else {
    subjectList.push({
      id: subjectName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: subjectName,
      teacher: teacherName,
      published: true,
      assessments: assessments.map((a) => ({ ...a })),
    });
  }
};

export const mergeAssessmentsIntoRecord = (studentName, subjectName, teacherName, assessments) => {
  const record = getStudentRecord(studentName);
  mergeAssessmentsIntoSubjectList(record.subjects, subjectName, teacherName, assessments);
  persist();
};

// A submission is either written content (contentType "text") or an
// uploaded file already converted to PDF client-side (contentType
// "document", carrying documentDataUrl + documentName) — see
// TeacherPortal/syllabusFile.js.
export const mergeSyllabusIntoRecord = (studentName, submission) => {
  const record = getStudentRecord(studentName);
  const isDocument = submission.contentType === "document";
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
  const existing = record.syllabus.find((s) => s.subject === submission.subject);
  if (existing) Object.assign(existing, fields);
  else record.syllabus.push(fields);
  persist();
};

export const subscribeToStudentRecords = (callback) => {
  const handler = (e) => {
    if (e.key !== STORAGE_KEY) return;
    const next = load();
    studentRecords.length = 0;
    studentRecords.push(...next);
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};
