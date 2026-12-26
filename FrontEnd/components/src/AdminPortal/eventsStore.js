// Homepage "Upcoming events" teaser and the public full calendar page.
// Sub Admin-created events sit here as PENDING until Admin approves or
// rejects them (same queue-until-approved shape as whyHibsPhotos.js);
// Admin's own events publish immediately. Backed by the real API (see
// /BackEnd).
//
// Two separate remote stores, matching the backend's public/admin split:
// the public homepage/calendar only ever needs APPROVED events and must
// never depend on the admin key being configured, while the Admin/Sub
// Admin moderation views need every status.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete } from "../apiClient.js";

// Public — approved events only, read by the homepage's "Upcoming events"
// teaser and the full calendar page.
const publicStore = createRemoteListStore(() => apiGet("/api/events"));

export const events = publicStore.items;
export const subscribeToEvents = publicStore.subscribe;

// Admin/Sub Admin moderation — every status (PENDING/APPROVED/REJECTED),
// gated by the admin key stopgap.
const adminStore = createRemoteListStore(() => apiGet("/api/events/all"));

export const eventSubmissions = adminStore.items;
export const subscribeToEventSubmissions = adminStore.subscribe;

const refreshBoth = () => Promise.all([publicStore.hydrate(), adminStore.hydrate()]);

export const submitEventForApproval = async ({ title, eventDate, timeLabel, location, description, submittedBy }) => {
  const created = await apiPost("/api/events/propose", { title, eventDate, timeLabel, location, description, submittedBy });
  await refreshBoth();
  return created;
};

export const publishEventDirectly = async ({ title, eventDate, timeLabel, location, description, publishedBy }) => {
  const created = await apiPost("/api/events", { title, eventDate, timeLabel, location, description, publishedBy });
  await refreshBoth();
  return created;
};

export const cancelEventSubmission = async (id) => {
  await apiDelete(`/api/events/${id}`);
  await refreshBoth();
};

export const approveEvent = async (id, approverName) => {
  await apiPatch(`/api/events/${id}/approve`, { approverName });
  await refreshBoth();
};

export const rejectEvent = async (id, approverName, note) => {
  await apiPatch(`/api/events/${id}/reject`, { approverName, note });
  await refreshBoth();
};

// Removes a live/approved event outright (Admin only) — same delete
// endpoint used for cancelling a still-pending one.
export const removeLiveEvent = (id) => cancelEventSubmission(id);
