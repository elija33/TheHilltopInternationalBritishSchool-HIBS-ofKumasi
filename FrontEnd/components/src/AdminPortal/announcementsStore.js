// School-wide/class/teacher/parent/main-page announcements, posted by
// Admin or Sub Admin. Previously a plain in-memory array living in
// mockData.js (not even localStorage-backed — the most literal instance
// of "an admin's change only shows on their own device"). Backed by the
// real API (see /BackEnd) so a post reaches every device, not just the
// browser tab that made it.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiFileUrl } from "../apiClient.js";

const toLocal = (row) => ({ ...row, image: row.image ? apiFileUrl(row.image) : row.image });

const store = createRemoteListStore(async () => {
  const rows = await apiGet("/api/announcements");
  return rows.map(toLocal);
});

export const announcements = store.items;
export const subscribeToAnnouncements = store.subscribe;

export const addAnnouncement = async (announcement) => {
  const created = await apiPost("/api/announcements", announcement);
  await store.hydrate();
  return created;
};
