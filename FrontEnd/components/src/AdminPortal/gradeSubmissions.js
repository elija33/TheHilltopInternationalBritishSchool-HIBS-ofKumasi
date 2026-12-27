// End-of-term grade submissions, filed by a subject teacher and sitting here
// untouched until a Headmaster who oversees that class approves them — same
// queue-until-approved shape as the headmaster/account request stores and
// gradeCorrectionsStore. A mark is not real, and is not shown to anyone,
// until someone with authority over that class has signed off on it.
//
// Backend-backed (see /BackEnd's grade_submission table): approving now
// merges the marks into the real student_record server-side
// (BackEnd/src/studentRecordMerge.js), so StudentPortal/Grades.jsx reads
// them immediately regardless of device/browser.
import { children as parentChildren } from "../ParentPortal/mockData";
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/grade-submissions"));

export const gradeSubmissions = store.items;

export const addGradeSubmission = async (submission) => {
  const created = await apiPost("/api/grade-submissions", submission);
  await store.hydrate();
  return created;
};

// ParentPortal/mockData.js's `children` list is session-only and was never
// backend-backed (confirmed — it's a plain hardcoded mock, not a
// localStorage store), so reflecting an approval there stays this one
// client-side-only step, run after the real backend approval succeeds.
const publishEntryToParentPortal = (studentName, subjectName, teacherName, assessments) => {
  const child = parentChildren.find((c) => c.name === studentName && c.status === "active");
  if (!child) return;
  const existing = child.subjects.find((s) => s.name === subjectName);
  if (existing) {
    existing.published = true;
    assessments.forEach((a) => {
      const idx = existing.assessments.findIndex((ea) => ea.name === a.name);
      if (idx !== -1) existing.assessments[idx] = { ...a };
      else existing.assessments.push({ ...a });
    });
  } else {
    child.subjects.push({
      id: subjectName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: subjectName,
      teacher: teacherName,
      published: true,
      assessments: assessments.map((a) => ({ ...a })),
    });
  }
};

export const approveSubmission = async (id, approverName) => {
  const submission = gradeSubmissions.find((s) => s.id === id);
  const updated = await apiPatch(`/api/grade-submissions/${id}/approve`, { approverName });
  await store.hydrate();
  if (submission) {
    submission.entries.forEach((entry) => {
      publishEntryToParentPortal(entry.studentName, submission.subject, submission.teacherName, entry.assessments);
    });
  }
  return updated;
};

export const rejectSubmission = async (id, approverName, note) => {
  const updated = await apiPatch(`/api/grade-submissions/${id}/reject`, { approverName, note });
  await store.hydrate();
  return updated;
};

export const subscribeToGradeSubmissions = (callback) => store.subscribe(callback);
