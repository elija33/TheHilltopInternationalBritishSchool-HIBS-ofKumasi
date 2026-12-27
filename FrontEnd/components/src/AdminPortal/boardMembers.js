// Public "Board of Directors" page roster. Same create/edit/delete-with-
// approval shape as teachingStaffCards.js / ptaMembers.js: Admin's changes
// apply directly to `boardMembers`, Sub Admin's sit in `boardSubmissions`
// as PENDING until Admin approves or rejects them. Backend-backed (see
// /BackEnd's board_member/board_submission tables) so a request made on
// one device is visible for approval by an Admin on another.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete, apiFileUrl } from "../apiClient.js";

export const TIER_LIST = ["leadership", "director", "member"];
export const TIER_LABELS = {
  leadership: "Leadership",
  director: "Director",
  member: "Board Member",
};

const toLocal = (row) => ({ ...row, photoDataUrl: apiFileUrl(row.photoDataUrl) });

const membersStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/board-members");
  return rows.map(toLocal);
});
const submissionsStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/board-members/submissions");
  return rows.map((s) => ({ ...s, proposedData: s.proposedData ? toLocal(s.proposedData) : s.proposedData }));
});

export const boardMembers = membersStore.items;
export const boardSubmissions = submissionsStore.items;

// ---- Admin: direct actions, no approval needed ----
export const createMemberDirectly = async (data) => {
  const created = await apiPost("/api/board-members", data);
  await membersStore.hydrate();
  return created;
};

export const editMemberDirectly = async (id, data) => {
  await apiPatch(`/api/board-members/${id}`, data);
  await membersStore.hydrate();
};

export const deleteMemberDirectly = async (id) => {
  await apiDelete(`/api/board-members/${id}`);
  await membersStore.hydrate();
};

// ---- Sub Admin: proposals requiring Admin approval ----
export const proposeCreate = async (data, requestedBy) => {
  await apiPost("/api/board-members/submissions", { action: "CREATE", proposedData: data, requestedBy });
  await submissionsStore.hydrate();
};

export const proposeEdit = async (targetId, data, requestedBy) => {
  await apiPost("/api/board-members/submissions", { action: "EDIT", targetId, proposedData: data, requestedBy });
  await submissionsStore.hydrate();
};

export const proposeDelete = async (targetId, requestedBy) => {
  await apiPost("/api/board-members/submissions", { action: "DELETE", targetId, requestedBy });
  await submissionsStore.hydrate();
};

export const cancelSubmission = async (id) => {
  await apiDelete(`/api/board-members/submissions/${id}`);
  await submissionsStore.hydrate();
};

// ---- Admin: approve/reject a Sub Admin proposal ----
export const approveSubmission = async (id, approverName) => {
  await apiPatch(`/api/board-members/submissions/${id}/approve`, { approverName });
  await Promise.all([membersStore.hydrate(), submissionsStore.hydrate()]);
};

export const rejectSubmission = async (id, approverName, note) => {
  await apiPatch(`/api/board-members/submissions/${id}/reject`, { approverName, note });
  await submissionsStore.hydrate();
};

export const subscribeToBoardMembers = (callback) => {
  const unsubMembers = membersStore.subscribe(callback);
  const unsubSubmissions = submissionsStore.subscribe(callback);
  return () => {
    unsubMembers();
    unsubSubmissions();
  };
};
