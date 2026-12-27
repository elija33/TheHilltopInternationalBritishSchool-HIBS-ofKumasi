// End-of-term syllabus submissions, filed by a subject teacher and sitting
// here untouched until a Headmaster who oversees that class approves them —
// same queue-until-approved shape as gradeSubmissions.js. A syllabus is not
// visible to anyone until someone with authority over that class has signed
// off on it, and once submitted a teacher can't silently change it — only
// resubmit after a rejection.
//
// Backend-backed (see /BackEnd's syllabus_submission table): approving now
// merges the syllabus into the real student_record server-side
// (BackEnd/src/studentRecordMerge.js). A document upload's `documentDataUrl`
// is a server-relative path once it comes back from the API (not a base64
// data URL anymore) — wrap it with apiFileUrl() before using it as a link.
import { children as parentChildren } from "../ParentPortal/mockData";
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/syllabus-submissions"));

export const syllabusSubmissions = store.items;

export const addSyllabusSubmission = async (submission) => {
  const created = await apiPost("/api/syllabus-submissions", submission);
  await store.hydrate();
  return created;
};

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

// ParentPortal/mockData.js's `children` list is session-only and was never
// backend-backed, so reflecting an approval there stays this one
// client-side-only step, run after the real backend approval succeeds —
// same reasoning as gradeSubmissions.js's publishEntryToParentPortal.
const publishSyllabusToParentPortal = (submission) => {
  parentChildren
    .filter((c) => c.status === "active" && c.class === submission.class)
    .forEach((c) => {
      if (!c.syllabus) c.syllabus = [];
      mergeIntoSyllabusList(c.syllabus, submission);
    });
};

export const approveSyllabusSubmission = async (id, approverName) => {
  const updated = await apiPatch(`/api/syllabus-submissions/${id}/approve`, { approverName });
  await store.hydrate();
  publishSyllabusToParentPortal(updated);
  return updated;
};

export const rejectSyllabusSubmission = async (id, approverName, note) => {
  const updated = await apiPatch(`/api/syllabus-submissions/${id}/reject`, { approverName, note });
  await store.hydrate();
  return updated;
};

export const subscribeToSyllabusSubmissions = (callback) => store.subscribe(callback);
