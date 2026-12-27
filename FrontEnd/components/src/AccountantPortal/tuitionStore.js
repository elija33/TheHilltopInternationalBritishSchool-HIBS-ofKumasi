// Tuition charges posted by the Accountant. Matched to a Parent Portal
// child by studentName (the same name used in AdminPortal/mockData.js's
// `students` list and ParentPortal/mockData.js's `children` list).
//
// Backend-backed (see /BackEnd's tuition_record/tuition_record_history
// tables) so the accountant can post from one browser tab and the parent
// reads it from another, or a different device entirely.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/tuition-records"));

export const tuitionRecords = store.items;

// Every record carries its own amount history — the posted amount plus one
// entry per later change — so a parent can see what an amount was updated
// from/to (e.g. after a payment is recorded), not just its current value.
// History entries are computed server-side; the backend appends one
// whenever an update changes the amount.
export const addTuitionRecord = async (record) => {
  const created = await apiPost("/api/tuition-records", record);
  await store.hydrate();
  return created;
};

export const updateTuitionRecord = async (id, updates) => {
  await apiPatch(`/api/tuition-records/${id}`, updates);
  await store.hydrate();
};

export const deleteTuitionRecord = async (id) => {
  await apiDelete(`/api/tuition-records/${id}`);
  await store.hydrate();
};

export const subscribeToTuitionRecords = (callback) => store.subscribe(callback);
