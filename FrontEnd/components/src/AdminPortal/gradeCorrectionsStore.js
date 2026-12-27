// Requests from a teacher to correct an already-recorded mark (e.g. an
// Absent that should now be a real score, once a makeup exam is graded).
// Distinct from gradeSubmissions.js (a brand-new end-of-term submission
// awaiting Headmaster approval) — this is about amending something
// already on the record.
//
// Backend-backed (see /BackEnd's grade_correction table): resolving now
// amends the real student_record server-side the same way an approved
// submission would (BackEnd/src/routes/gradeCorrections.js's PATCH
// :id/resolve, via studentRecordMerge.js) — the backend also returns the
// assessment it just applied, so the client doesn't need to redo that calc.
import { children as parentChildren } from "../ParentPortal/mockData";
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPatch, apiDelete } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/grade-corrections"));

export const pendingCorrections = store.items;

// ParentPortal/mockData.js's `children` list is session-only and was never
// backend-backed, so reflecting a resolved correction there stays this one
// client-side-only step — same reasoning as gradeSubmissions.js.
const publishCorrectionToParentPortal = (correction, assessment) => {
  const child = parentChildren.find((c) => c.name === correction.student && c.status === "active");
  if (!child) return;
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
};

export const resolveCorrection = async (id, approverName) => {
  const correction = pendingCorrections.find((c) => c.id === id);
  const result = await apiPatch(`/api/grade-corrections/${id}/resolve`, { approverName });
  await store.hydrate();
  if (correction) publishCorrectionToParentPortal(correction, result.appliedAssessment);
  return result;
};

export const rejectCorrection = async (id) => {
  await apiDelete(`/api/grade-corrections/${id}`);
  await store.hydrate();
};

export const subscribeToGradeCorrections = (callback) => store.subscribe(callback);
