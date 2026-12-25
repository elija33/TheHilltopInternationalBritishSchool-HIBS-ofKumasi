// Photos for homepage cards with a "PHOTO: ..." placeholder — the "Why
// HIBS" cards and the "A day on campus" carousel cards. Sub Admin uploads
// sit here as PENDING until Admin approves or rejects them (same
// queue-until-approved shape as the grade/syllabus submissions); Admin's
// own uploads publish immediately. Backed by the real API (see /BackEnd).
//
// Two separate remote stores, matching the backend's public/admin split:
// the public homepage only ever needs APPROVED photos and must never
// depend on the admin key being configured, while the Admin/Sub Admin
// moderation views need every status. Keeping them separate also means a
// public visitor's browser never polls the admin-only endpoint.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete, apiFileUrl } from "../apiClient.js";

export const CARDS_META = [
  { key: "teachers", label: "Teachers & Classes" },
  { key: "labs", label: "Science & Computer Labs" },
  { key: "sports", label: "Sports & Clubs" },
  { key: "igcse", label: "Cambridge IGCSE" },
  { key: "campus-sports-day", label: "A day on campus — Sports Day" },
  { key: "campus-lab", label: "A day on campus — In the Lab" },
  { key: "campus-classes", label: "A day on campus — Small Classes" },
  { key: "campus-digital", label: "A day on campus — Digital Skills" },
  { key: "campus-boarding", label: "A day on campus — Boarding Life" },
  { key: "campus-clubs", label: "A day on campus — Clubs & Societies" },
  { key: "multicultural-community", label: "Who We Are — Multicultural Community" },
];

const toLocal = (row) => ({ ...row, imageDataUrl: apiFileUrl(row.imageDataUrl) });

// Public — approved photos only, read by the homepage's "Why HIBS" cards,
// "A day on campus" carousel and "Who We Are" culture photos.
const publicStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/why-hibs-photos");
  return rows.map(toLocal);
});

export const subscribeToWhyHibsPhotos = publicStore.subscribe;

// A card can carry more than one approved photo — WhyHibs.jsx rotates
// through whatever comes back here, same as the Cambridge IGCSE card's
// original 3-photo set.
export const getApprovedPhotosForCard = (cardKey) =>
  publicStore.items.filter((s) => s.cardKey === cardKey).map((s) => ({ id: s.id, imageDataUrl: s.imageDataUrl }));

// Admin/Sub Admin moderation — every status (PENDING/APPROVED/REJECTED),
// gated by the admin key stopgap.
const adminStore = createRemoteListStore(async () => {
  const rows = await apiGet("/api/why-hibs-photos/all");
  return rows.map(toLocal);
});

export const photoSubmissions = adminStore.items;
export const subscribeToPhotoSubmissions = adminStore.subscribe;

const refreshBoth = () => Promise.all([publicStore.hydrate(), adminStore.hydrate()]);

export const submitPhotoForApproval = async ({ cardKey, cardLabel, imageDataUrl, submittedBy }) => {
  const created = await apiPost("/api/why-hibs-photos/propose", { cardKey, cardLabel, imageDataUrl, submittedBy });
  await refreshBoth();
  return created;
};

export const publishPhotoDirectly = async ({ cardKey, cardLabel, imageDataUrl, publishedBy }) => {
  const created = await apiPost("/api/why-hibs-photos", { cardKey, cardLabel, imageDataUrl, publishedBy });
  await refreshBoth();
  return created;
};

export const cancelPhotoSubmission = async (id) => {
  await apiDelete(`/api/why-hibs-photos/${id}`);
  await refreshBoth();
};

export const approvePhotoSubmission = async (id, approverName) => {
  await apiPatch(`/api/why-hibs-photos/${id}/approve`, { approverName });
  await refreshBoth();
};

export const rejectPhotoSubmission = async (id, approverName, note) => {
  await apiPatch(`/api/why-hibs-photos/${id}/reject`, { approverName, note });
  await refreshBoth();
};

// Removes one approved photo (a card can have several) — it stays in the
// history below as a rejected entry rather than disappearing silently. If
// this was the card's last approved photo, it falls back to the
// placeholder/fallback rotation automatically, since nothing APPROVED is
// left for getApprovedPhotosForCard to return.
export const removeApprovedPhoto = (submissionId, actorName) =>
  rejectPhotoSubmission(submissionId, actorName, "Removed by admin.");
