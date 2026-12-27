// Public "Alumni" page roster. Same create/edit/delete-with-approval shape
// as administrativeStaffDirectory.js: Admin's changes apply directly to
// `alumniProfiles`, Sub Admin's sit in `alumniSubmissions` as PENDING until
// Admin approves or rejects them. Backend-backed (see /BackEnd's
// alumni_profile/alumni_submission tables) so a request made on one device
// is visible for approval by an Admin on another.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete, apiFileUrl } from "../apiClient.js";

const toLocal = (row) => ({ ...row, photoDataUrl: apiFileUrl(row.photoDataUrl) });

const alumniStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/alumni");
  return rows.map(toLocal);
});
const submissionsStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/alumni/submissions");
  return rows.map((s) => ({ ...s, proposedData: s.proposedData ? toLocal(s.proposedData) : s.proposedData }));
});

export const alumniProfiles = alumniStore.items;
export const alumniSubmissions = submissionsStore.items;

// ---- Admin: direct actions, no approval needed ----
export const createAlumniDirectly = async (data) => {
  const created = await apiPost("/api/alumni", data);
  await alumniStore.hydrate();
  return created;
};

export const editAlumniDirectly = async (id, data) => {
  await apiPatch(`/api/alumni/${id}`, data);
  await alumniStore.hydrate();
};

export const deleteAlumniDirectly = async (id) => {
  await apiDelete(`/api/alumni/${id}`);
  await alumniStore.hydrate();
};

// ---- Sub Admin: proposals requiring Admin approval ----
export const proposeCreate = async (data, requestedBy) => {
  await apiPost("/api/alumni/submissions", { action: "CREATE", proposedData: data, requestedBy });
  await submissionsStore.hydrate();
};

export const proposeEdit = async (targetId, data, requestedBy) => {
  await apiPost("/api/alumni/submissions", { action: "EDIT", targetId, proposedData: data, requestedBy });
  await submissionsStore.hydrate();
};

export const proposeDelete = async (targetId, requestedBy) => {
  await apiPost("/api/alumni/submissions", { action: "DELETE", targetId, requestedBy });
  await submissionsStore.hydrate();
};

export const cancelSubmission = async (id) => {
  await apiDelete(`/api/alumni/submissions/${id}`);
  await submissionsStore.hydrate();
};

// ---- Admin: approve/reject a Sub Admin proposal ----
export const approveSubmission = async (id, approverName) => {
  await apiPatch(`/api/alumni/submissions/${id}/approve`, { approverName });
  await Promise.all([alumniStore.hydrate(), submissionsStore.hydrate()]);
};

export const rejectSubmission = async (id, approverName, note) => {
  await apiPatch(`/api/alumni/submissions/${id}/reject`, { approverName, note });
  await submissionsStore.hydrate();
};

export const subscribeToAlumniProfiles = (callback) => {
  const unsubAlumni = alumniStore.subscribe(callback);
  const unsubSubmissions = submissionsStore.subscribe(callback);
  return () => {
    unsubAlumni();
    unsubSubmissions();
  };
};
