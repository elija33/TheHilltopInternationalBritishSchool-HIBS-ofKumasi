// Admin-managed content for the public Boarding Facilities checklist
// (CampusLife/BoardingChecklist.jsx). Boys and Girls each have their own
// ordered list of categories, each holding an ordered list of items —
// admin add/edit/delete applies directly (no approval queue, matching
// Accountants.jsx/SubAdmins.jsx: this is an Admin-only page). Seeded from
// the content the school originally supplied in boardingChecklistData.js,
// then localStorage-backed from there so edits persist and are visible on
// the public page (including in other tabs) without a backend.
//
// NOT to be confused with the *parent's* tick state, which the public page
// stores separately under "hibs_boarding_checklist_<gender>" — this store
// uses a different key so the two never collide.
import { BOYS_CHECKLIST, GIRLS_CHECKLIST } from "../CampusLife/boardingChecklistData";

const STORAGE_KEY = (gender) => `hibs_boarding_checklist_content_${gender}`;
const SEEDS = { boys: BOYS_CHECKLIST, girls: GIRLS_CHECKLIST };

const loadGender = (gender) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(gender));
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to seed
  }
  return SEEDS[gender];
};

export const boardingChecklistContent = {
  boys: loadGender("boys"),
  girls: loadGender("girls"),
};

// Deliberately NOT swallowed — the caller needs to know a save failed so it
// can tell the admin instead of silently losing their change.
const persist = (gender) =>
  localStorage.setItem(STORAGE_KEY(gender), JSON.stringify(boardingChecklistContent[gender]));

export const nextCategoryKey = () => `cat-${Date.now()}`;
export const nextItemId = () => `item-${Date.now()}`;

const findCategory = (gender, categoryKey) =>
  boardingChecklistContent[gender].find((c) => c.key === categoryKey);

export const addCategory = (gender, { title, icon }) => {
  boardingChecklistContent[gender].push({ key: nextCategoryKey(), icon, title, items: [] });
  persist(gender);
};

export const editCategory = (gender, categoryKey, { title, icon }) => {
  const cat = findCategory(gender, categoryKey);
  if (cat) {
    cat.title = title;
    cat.icon = icon;
  }
  persist(gender);
};

export const deleteCategory = (gender, categoryKey) => {
  const list = boardingChecklistContent[gender];
  const idx = list.findIndex((c) => c.key === categoryKey);
  if (idx !== -1) list.splice(idx, 1);
  persist(gender);
};

export const addItem = (gender, categoryKey, data) => {
  const cat = findCategory(gender, categoryKey);
  if (!cat) return;
  cat.items.push({ id: nextItemId(), ...data });
  persist(gender);
};

export const editItem = (gender, categoryKey, itemId, data) => {
  const cat = findCategory(gender, categoryKey);
  if (!cat) return;
  const item = cat.items.find((i) => i.id === itemId);
  if (item) Object.assign(item, data);
  persist(gender);
};

export const deleteItem = (gender, categoryKey, itemId) => {
  const cat = findCategory(gender, categoryKey);
  if (!cat) return;
  const idx = cat.items.findIndex((i) => i.id === itemId);
  if (idx !== -1) cat.items.splice(idx, 1);
  persist(gender);
};

export const subscribeToBoardingChecklistContent = (callback) => {
  const handler = (e) => {
    if (e.key !== STORAGE_KEY("boys") && e.key !== STORAGE_KEY("girls")) return;
    ["boys", "girls"].forEach((gender) => {
      const next = loadGender(gender);
      boardingChecklistContent[gender].length = 0;
      boardingChecklistContent[gender].push(...next);
    });
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};
