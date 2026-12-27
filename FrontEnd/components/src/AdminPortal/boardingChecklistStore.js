// Admin-managed content for the public Boarding Facilities checklist
// (CampusLife/BoardingChecklist.jsx). Boys and Girls each have their own
// ordered list of categories, each holding an ordered list of items —
// admin add/edit/delete applies directly (no approval queue, matching
// Accountants.jsx/SubAdmins.jsx: this is an Admin-only page). Backend-backed
// (see /BackEnd's boarding_checklist_category/boarding_checklist_item
// tables, seeded from the content the school originally supplied in
// boardingChecklistData.js) so an edit on one device is visible everywhere.
//
// NOT to be confused with the *parent's* tick state, which the public page
// still stores in localStorage under "hibs_boarding_checklist_<gender>" —
// that's per-visitor progress, not content, so it stays local.
import { apiGet, apiPost, apiPatch, apiDelete } from "../apiClient.js";

export const boardingChecklistContent = { boys: [], girls: [] };

const listeners = new Set();
const notify = () => listeners.forEach((cb) => cb());

export const hydrateBoardingChecklistContent = async () => {
  try {
    const data = await apiGet("/api/boarding-checklist");
    boardingChecklistContent.boys = data.boys;
    boardingChecklistContent.girls = data.girls;
  } catch {
    // Offline/backend hiccup — keep showing whatever was already loaded.
  } finally {
    notify();
  }
};

let pollHandle = null;
export const subscribeToBoardingChecklistContent = (callback) => {
  listeners.add(callback);
  if (!pollHandle) pollHandle = setInterval(hydrateBoardingChecklistContent, 20000);
  return () => {
    listeners.delete(callback);
    if (listeners.size === 0 && pollHandle) {
      clearInterval(pollHandle);
      pollHandle = null;
    }
  };
};

export const addCategory = async (gender, { title, icon }) => {
  await apiPost("/api/boarding-checklist/categories", { gender, icon, title });
  await hydrateBoardingChecklistContent();
};

export const editCategory = async (gender, categoryKey, { title, icon }) => {
  await apiPatch(`/api/boarding-checklist/categories/${categoryKey}`, { icon, title });
  await hydrateBoardingChecklistContent();
};

export const deleteCategory = async (gender, categoryKey) => {
  await apiDelete(`/api/boarding-checklist/categories/${categoryKey}`);
  await hydrateBoardingChecklistContent();
};

export const addItem = async (gender, categoryKey, data) => {
  await apiPost(`/api/boarding-checklist/categories/${categoryKey}/items`, data);
  await hydrateBoardingChecklistContent();
};

export const editItem = async (gender, categoryKey, itemId, data) => {
  await apiPatch(`/api/boarding-checklist/items/${itemId}`, data);
  await hydrateBoardingChecklistContent();
};

export const deleteItem = async (gender, categoryKey, itemId) => {
  await apiDelete(`/api/boarding-checklist/items/${itemId}`);
  await hydrateBoardingChecklistContent();
};

hydrateBoardingChecklistContent();
