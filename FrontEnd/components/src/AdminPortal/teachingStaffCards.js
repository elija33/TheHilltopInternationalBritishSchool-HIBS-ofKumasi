// Public "Teaching Staff" page roster. Sub Admin's create/edit/delete
// requests sit in `teachingStaffSubmissions` as PENDING until Admin
// approves or rejects them. Admin's own changes apply directly to
// `teachingStaffCards`. Backend-backed (see /BackEnd's
// teaching_staff_card/teaching_staff_submission tables) so a request made
// on one device is visible for approval by an Admin on another.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete, apiFileUrl } from "../apiClient.js";

export const CATEGORY_LIST = [
  "Mathematics",
  "Arts & PE",
  "Sciences",
  "ICT",
  "Humanities & Business",
  "Languages",
];

const toLocal = (row) => ({ ...row, photoDataUrl: apiFileUrl(row.photoDataUrl) });

const cardsStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/teaching-staff-cards");
  return rows.map(toLocal);
});
const submissionsStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/teaching-staff-cards/submissions");
  return rows.map((s) => ({ ...s, proposedData: s.proposedData ? toLocal(s.proposedData) : s.proposedData }));
});

export const teachingStaffCards = cardsStore.items;
export const teachingStaffSubmissions = submissionsStore.items;

// ---- Admin: direct actions, no approval needed ----
export const createCardDirectly = async (data) => {
  const created = await apiPost("/api/teaching-staff-cards", data);
  await cardsStore.hydrate();
  return created;
};

export const editCardDirectly = async (id, data) => {
  await apiPatch(`/api/teaching-staff-cards/${id}`, data);
  await cardsStore.hydrate();
};

export const deleteCardDirectly = async (id) => {
  await apiDelete(`/api/teaching-staff-cards/${id}`);
  await cardsStore.hydrate();
};

// ---- Sub Admin: proposals requiring Admin approval ----
export const proposeCreate = async (data, requestedBy) => {
  await apiPost("/api/teaching-staff-cards/submissions", { action: "CREATE", proposedData: data, requestedBy });
  await submissionsStore.hydrate();
};

export const proposeEdit = async (targetId, data, requestedBy) => {
  await apiPost("/api/teaching-staff-cards/submissions", {
    action: "EDIT",
    targetId,
    proposedData: data,
    requestedBy,
  });
  await submissionsStore.hydrate();
};

export const proposeDelete = async (targetId, requestedBy) => {
  await apiPost("/api/teaching-staff-cards/submissions", { action: "DELETE", targetId, requestedBy });
  await submissionsStore.hydrate();
};

export const cancelSubmission = async (id) => {
  await apiDelete(`/api/teaching-staff-cards/submissions/${id}`);
  await submissionsStore.hydrate();
};

// ---- Admin: approve/reject a Sub Admin proposal ----
export const approveSubmission = async (id, approverName) => {
  await apiPatch(`/api/teaching-staff-cards/submissions/${id}/approve`, { approverName });
  await Promise.all([cardsStore.hydrate(), submissionsStore.hydrate()]);
};

export const rejectSubmission = async (id, approverName, note) => {
  await apiPatch(`/api/teaching-staff-cards/submissions/${id}/reject`, { approverName, note });
  await submissionsStore.hydrate();
};

export const subscribeToTeachingStaff = (callback) => {
  const unsubCards = cardsStore.subscribe(callback);
  const unsubSubmissions = submissionsStore.subscribe(callback);
  return () => {
    unsubCards();
    unsubSubmissions();
  };
};
