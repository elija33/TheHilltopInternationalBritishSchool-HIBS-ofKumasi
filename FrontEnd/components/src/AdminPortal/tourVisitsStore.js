// Visit requests submitted through the public Tours & Open Days form.
// Named "tourVisitsStore" (not "tourVisits") to avoid the case-insensitive
// filesystem collision that bit applications.js/Applications.jsx earlier —
// no component should ever share this exact name.
//
// Like contactMessages.js, no approval step is needed — a visit request
// isn't granting anyone access, it's just a scheduling request for the
// School Office to read and action. Both Admin and Sub Admin can see and
// mark/delete these, same shared-visibility model as Announcements.
// Backed by the real API (see /BackEnd) so a request reaches the school's
// own server, not just the visitor's browser.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/tour-requests"));

export const tourVisits = store.items;
export const subscribeToTourVisits = store.subscribe;

export const addTourVisit = async (visit) => {
  const created = await apiPost("/api/tour-requests", visit);
  await store.hydrate();
  return created;
};

export const updateTourVisit = async (id, updates) => {
  await apiPatch(`/api/tour-requests/${id}`, updates);
  await store.hydrate();
};

export const deleteTourVisit = async (id) => {
  await apiDelete(`/api/tour-requests/${id}`);
  await store.hydrate();
};
