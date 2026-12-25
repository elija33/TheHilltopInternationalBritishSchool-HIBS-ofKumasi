// Sub Admin-proposed changes to headmaster records (create/edit/delete,
// including class oversight assignment), awaiting Admin approval. Backed
// by the real API (see /BackEnd) — replaces approvals.js's
// headmasterApprovalQueue, which reset to its hardcoded seed on every
// reload.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/headmaster-requests"));

export const headmasterRequests = store.items;
export const subscribeToHeadmasterRequests = store.subscribe;

export const submitHeadmasterRequest = async ({ action, targetId, proposedData, requestedBy }) => {
  const created = await apiPost("/api/headmaster-requests", { action, targetId, proposedData, requestedBy });
  await store.hydrate();
  return created;
};

export const approveHeadmasterRequest = async (id) => {
  await apiPatch(`/api/headmaster-requests/${id}/approve`, {});
  await store.hydrate();
};

export const rejectHeadmasterRequest = async (id) => {
  await apiPatch(`/api/headmaster-requests/${id}/reject`, {});
  await store.hydrate();
};

export const cancelHeadmasterRequest = async (id) => {
  await apiDelete(`/api/headmaster-requests/${id}`);
  await store.hydrate();
};
