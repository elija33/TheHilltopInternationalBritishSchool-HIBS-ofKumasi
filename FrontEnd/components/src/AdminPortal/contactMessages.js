// Messages submitted through the public Contact Us form. No approval is
// needed here — unlike the account/grade/syllabus queues, a contact message
// isn't granting anyone access to anything, it's just mail for the School
// Office to read and action. Backed by the real API (see /BackEnd) so a
// message submitted by a visitor actually reaches the school's server,
// not just that visitor's own browser.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/contact-messages"));

export const contactMessages = store.items;
export const subscribeToContactMessages = store.subscribe;

export const addContactMessage = async (msg) => {
  const created = await apiPost("/api/contact-messages", msg);
  await store.hydrate();
  return created;
};

export const updateContactMessage = async (id, updates) => {
  await apiPatch(`/api/contact-messages/${id}`, updates);
  await store.hydrate();
};

export const deleteContactMessage = async (id) => {
  await apiDelete(`/api/contact-messages/${id}`);
  await store.hydrate();
};
