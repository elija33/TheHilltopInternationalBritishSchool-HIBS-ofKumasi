// Images shown in the rotating homepage hero carousel. Admin manages this
// list from /portal/admin/carousel — Home/Hero.jsx just reads this array in
// order, so adding, removing or reordering a slide here changes the
// homepage immediately, no deploy needed. Backed by the real API (see
// /BackEnd) so a slide an admin adds reaches every device, not just their
// own browser.
import seed1 from "../../image/hilltop-1.jpg";
import seed2 from "../../image/hilltop-2.jpg";
import seed3 from "../../image/hilltop-3.jpg";
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch, apiDelete, apiFileUrl } from "../apiClient.js";

// Shown only until the first real slide is added server-side, so the
// homepage never shows a blank carousel.
const FALLBACK_SLIDES = [
  { id: "cs-1", imageUrl: seed1, alt: "Students on the HIBS campus" },
  { id: "cs-2", imageUrl: seed2, alt: "HIBS students together" },
  { id: "cs-3", imageUrl: seed3, alt: "HIBS campus grounds" },
];

const toLocal = (row) => ({ ...row, imageUrl: apiFileUrl(row.imageUrl) });

const store = createRemoteListStore(async () => {
  const rows = await apiGet("/api/carousel-slides");
  return rows.length > 0 ? rows.map(toLocal) : FALLBACK_SLIDES;
});

export const carouselSlides = store.items;
export const subscribeToCarouselSlides = store.subscribe;

export const addCarouselSlide = async (slide) => {
  const created = await apiPost("/api/carousel-slides", slide);
  await store.hydrate();
  return created;
};

export const removeCarouselSlide = async (id) => {
  await apiDelete(`/api/carousel-slides/${id}`);
  await store.hydrate();
};

export const moveCarouselSlide = async (id, direction) => {
  await apiPatch(`/api/carousel-slides/${id}/move`, { direction });
  await store.hydrate();
};
