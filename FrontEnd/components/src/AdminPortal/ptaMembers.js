// Public "Our PTA" page executive committee roster. Same
// create/edit/delete-with-approval shape as teachingStaffCards.js: Admin's
// changes apply directly to `ptaMembers`, Sub Admin's sit in
// `ptaSubmissions` as PENDING until Admin approves or rejects them.
// Backend-backed (see /BackEnd's pta_member/pta_submission tables) so a
// request made on one device is visible for approval by an Admin on
// another.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete, apiFileUrl } from "../apiClient.js";

const toLocal = (row) => ({ ...row, photoDataUrl: apiFileUrl(row.photoDataUrl) });

const membersStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/pta-members");
  return rows.map(toLocal);
});
const submissionsStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/pta-members/submissions");
  return rows.map((s) => ({ ...s, proposedData: s.proposedData ? toLocal(s.proposedData) : s.proposedData }));
});

export const ptaMembers = membersStore.items;
export const ptaSubmissions = submissionsStore.items;

// ---- Admin: direct actions, no approval needed ----
export const createMemberDirectly = async (data) => {
  const created = await apiPost("/api/pta-members", data);
  await membersStore.hydrate();
  return created;
};

export const editMemberDirectly = async (id, data) => {
  await apiPatch(`/api/pta-members/${id}`, data);
  await membersStore.hydrate();
};

export const deleteMemberDirectly = async (id) => {
  await apiDelete(`/api/pta-members/${id}`);
  await membersStore.hydrate();
};

// ---- Sub Admin: proposals requiring Admin approval ----
export const proposeCreate = async (data, requestedBy) => {
  await apiPost("/api/pta-members/submissions", { action: "CREATE", proposedData: data, requestedBy });
  await submissionsStore.hydrate();
};

export const proposeEdit = async (targetId, data, requestedBy) => {
  await apiPost("/api/pta-members/submissions", { action: "EDIT", targetId, proposedData: data, requestedBy });
  await submissionsStore.hydrate();
};

export const proposeDelete = async (targetId, requestedBy) => {
  await apiPost("/api/pta-members/submissions", { action: "DELETE", targetId, requestedBy });
  await submissionsStore.hydrate();
};

export const cancelSubmission = async (id) => {
  await apiDelete(`/api/pta-members/submissions/${id}`);
  await submissionsStore.hydrate();
};

// ---- Admin: approve/reject a Sub Admin proposal ----
export const approveSubmission = async (id, approverName) => {
  await apiPatch(`/api/pta-members/submissions/${id}/approve`, { approverName });
  await Promise.all([membersStore.hydrate(), submissionsStore.hydrate()]);
};

export const rejectSubmission = async (id, approverName, note) => {
  await apiPatch(`/api/pta-members/submissions/${id}/reject`, { approverName, note });
  await submissionsStore.hydrate();
};

export const subscribeToPtaMembers = (callback) => {
  const unsubMembers = membersStore.subscribe(callback);
  const unsubSubmissions = submissionsStore.subscribe(callback);
  return () => {
    unsubMembers();
    unsubSubmissions();
  };
};
