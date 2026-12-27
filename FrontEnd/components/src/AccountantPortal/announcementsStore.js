// Announcements posted by the Accountant. Unlike AdminPortal/announcements.js
// (the public "main_page" news feed), these are a separate, parent-only
// channel — they never appear on /news or any other portal, only on the
// Parent Portal, per "the accountant should be able to post an announcement
// to the parents page only."
//
// Backend-backed (see /BackEnd's parent_announcement table) for the same
// cross-device reason as tuitionStore.js: the accountant posts from one
// browser tab and the parent reads it from another.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/parent-announcements"));

export const parentAnnouncements = store.items;

export const addParentAnnouncement = async (announcement) => {
  const created = await apiPost("/api/parent-announcements", announcement);
  await store.hydrate();
  return created;
};

export const updateParentAnnouncement = async (id, updates) => {
  await apiPatch(`/api/parent-announcements/${id}`, updates);
  await store.hydrate();
};

export const deleteParentAnnouncement = async (id) => {
  await apiDelete(`/api/parent-announcements/${id}`);
  await store.hydrate();
};

export const subscribeToParentAnnouncements = (callback) => store.subscribe(callback);
