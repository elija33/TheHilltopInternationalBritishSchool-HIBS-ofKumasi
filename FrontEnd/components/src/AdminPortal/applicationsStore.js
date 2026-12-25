// Submissions from the public /apply/form wizard. No approval workflow —
// an application isn't approved/rejected in-app, admissions staff follow
// up with the family directly — just a shared inbox so a submitted
// application doesn't vanish into the void. Backed by the real API (see
// /BackEnd) so a submission reaches the school's own server, not just the
// visitor's browser.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete, apiFileUrl } from "../apiClient.js";

const toLocalDocuments = (documents) => {
  if (!documents) return {};
  const mapped = {};
  for (const [field, doc] of Object.entries(documents)) {
    mapped[field] = { ...doc, dataUrl: apiFileUrl(doc.dataUrl) };
  }
  return mapped;
};

const toLocal = (row) => ({ ...row, documents: toLocalDocuments(row.documents) });

const store = createRemoteListStore(async () => {
  const rows = await apiGet("/api/applications");
  return rows.map(toLocal);
});

export const applications = store.items;
export const subscribeToApplications = store.subscribe;

export const addApplication = async (application) => {
  const created = await apiPost("/api/applications", application);
  await store.hydrate();
  return created;
};

export const updateApplication = async (id, updates) => {
  await apiPatch(`/api/applications/${id}`, updates);
  await store.hydrate();
};

export const deleteApplication = async (id) => {
  await apiDelete(`/api/applications/${id}`);
  await store.hydrate();
};
