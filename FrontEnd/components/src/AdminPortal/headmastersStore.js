// Headmasters oversee a set of classes. Backed by the real API (see
// /BackEnd) so HeadmasterLogin.jsx resolves against the actual current
// list on every device, not a hardcoded literal that resets on reload.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/headmasters"));

export const headmasters = store.items;
export const subscribeToHeadmasters = store.subscribe;

// Which classes already have a headmaster — same "one owner per class"
// pattern as assignmentAvailability() for teachers, so the UI can disable
// classes another headmaster already oversees instead of silently allowing
// two headmasters to claim the same class.
export const headmasterClassAvailability = (excludeId = null) => {
  const taken = new Set();
  headmasters
    .filter((hm) => hm.id !== excludeId)
    .forEach((hm) => hm.classes.forEach((c) => taken.add(c)));
  return { isClassTaken: (c) => taken.has(c) };
};

// Called only from the Admin HeadmasterApprovals approve flow — Sub Admin
// proposals go through headmasterRequestsStore.js first.
export const createHeadmaster = async (data) => {
  const created = await apiPost("/api/headmasters", data);
  await store.hydrate();
  return created;
};

export const updateHeadmaster = async (id, data) => {
  await apiPatch(`/api/headmasters/${id}`, data);
  await store.hydrate();
};

export const deleteHeadmaster = async (id) => {
  await apiDelete(`/api/headmasters/${id}`);
  await store.hydrate();
};
