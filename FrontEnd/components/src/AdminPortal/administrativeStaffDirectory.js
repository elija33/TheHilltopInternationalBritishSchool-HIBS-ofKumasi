// Public "Administrative Staff" page roster. Same create/edit/delete-with-
// approval shape as ptaMembers.js: Admin's changes apply directly to
// `administrativeStaff`, Sub Admin's sit in `administrativeStaffSubmissions`
// as PENDING until Admin approves or rejects them. Backend-backed (see
// /BackEnd's administrative_staff/administrative_staff_submission tables)
// so a request made by a Sub Admin on one device is visible for approval by
// an Admin on another.
//
// Named "administrativeStaffDirectory" (not "administrativeStaff") to avoid
// the case-insensitive filesystem collision that bit
// applications.js/Applications.jsx earlier — no store should ever share its
// exact base name with a component in the same folder.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete, apiFileUrl } from "../apiClient.js";

const toLocal = (row) => ({ ...row, photoDataUrl: apiFileUrl(row.photoDataUrl) });

const staffStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/administrative-staff");
  return rows.map(toLocal);
});
const submissionsStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/administrative-staff/submissions");
  return rows.map((s) => ({ ...s, proposedData: s.proposedData ? toLocal(s.proposedData) : s.proposedData }));
});

export const administrativeStaff = staffStore.items;
export const administrativeStaffSubmissions = submissionsStore.items;

// ---- Admin: direct actions, no approval needed ----
export const createStaffDirectly = async (data) => {
  const created = await apiPost("/api/administrative-staff", data);
  await staffStore.hydrate();
  return created;
};

export const editStaffDirectly = async (id, data) => {
  await apiPatch(`/api/administrative-staff/${id}`, data);
  await staffStore.hydrate();
};

export const deleteStaffDirectly = async (id) => {
  await apiDelete(`/api/administrative-staff/${id}`);
  await staffStore.hydrate();
};

// ---- Sub Admin: proposals requiring Admin approval ----
export const proposeCreate = async (data, requestedBy) => {
  await apiPost("/api/administrative-staff/submissions", { action: "CREATE", proposedData: data, requestedBy });
  await submissionsStore.hydrate();
};

export const proposeEdit = async (targetId, data, requestedBy) => {
  await apiPost("/api/administrative-staff/submissions", {
    action: "EDIT",
    targetId,
    proposedData: data,
    requestedBy,
  });
  await submissionsStore.hydrate();
};

export const proposeDelete = async (targetId, requestedBy) => {
  await apiPost("/api/administrative-staff/submissions", { action: "DELETE", targetId, requestedBy });
  await submissionsStore.hydrate();
};

export const cancelSubmission = async (id) => {
  await apiDelete(`/api/administrative-staff/submissions/${id}`);
  await submissionsStore.hydrate();
};

// ---- Admin: approve/reject a Sub Admin proposal ----
export const approveSubmission = async (id, approverName) => {
  await apiPatch(`/api/administrative-staff/submissions/${id}/approve`, { approverName });
  await Promise.all([staffStore.hydrate(), submissionsStore.hydrate()]);
};

export const rejectSubmission = async (id, approverName, note) => {
  await apiPatch(`/api/administrative-staff/submissions/${id}/reject`, { approverName, note });
  await submissionsStore.hydrate();
};

export const subscribeToAdministrativeStaff = (callback) => {
  const unsubStaff = staffStore.subscribe(callback);
  const unsubSubmissions = submissionsStore.subscribe(callback);
  return () => {
    unsubStaff();
    unsubSubmissions();
  };
};
