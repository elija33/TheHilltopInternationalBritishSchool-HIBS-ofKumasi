// Sub Admin-created Teacher/Student/Parent accounts, awaiting Headmaster
// approval. Backed by the real API (see /BackEnd) — replaces
// approvals.js's pendingAccountRequests, which reset to its hardcoded
// seed on every reload. Approving a request still creates the real
// record client-side (teacherRecords/students/parents stay local for
// now, same as today) — only this queue itself needed to move.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/account-requests"));

export const accountRequests = store.items;
export const subscribeToAccountRequests = store.subscribe;

export const submitAccountRequest = async ({ type, proposedData, requestedBy }) => {
  const created = await apiPost("/api/account-requests", { type, proposedData, requestedBy });
  await store.hydrate();
  return created;
};

export const approveAccountRequest = async (id) => {
  await apiPatch(`/api/account-requests/${id}/approve`, {});
  await store.hydrate();
};

export const rejectAccountRequest = async (id) => {
  await apiPatch(`/api/account-requests/${id}/reject`, {});
  await store.hydrate();
};

export const cancelAccountRequest = async (id) => {
  await apiDelete(`/api/account-requests/${id}`);
  await store.hydrate();
};
