// Public "Board of Directors" page roster. Same create/edit/delete-with-
// approval shape as teachingStaffCards.js / ptaMembers.js: Admin's changes
// apply directly to `boardMembers`, Sub Admin's sit in `boardSubmissions`
// as PENDING until Admin approves or rejects them. Both lists are
// localStorage-backed so a request made in one tab (Sub Admin) is visible
// for approval in another (Admin). No seed data — every card comes from
// the Admin/Sub Admin "Board of Directors" page.
const MEMBERS_KEY = "hibs_board_members";
const SUBMISSIONS_KEY = "hibs_board_submissions";

export const TIER_LIST = ["leadership", "director", "member"];
export const TIER_LABELS = {
  leadership: "Leadership",
  director: "Director",
  member: "Board Member",
};

const loadMembers = () => {
  try {
    const raw = localStorage.getItem(MEMBERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to an empty list.
  }
  return [];
};

const loadSubmissions = () => {
  try {
    const raw = localStorage.getItem(SUBMISSIONS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to empty
  }
  return [];
};

export const boardMembers = loadMembers();
export const boardSubmissions = loadSubmissions();

// Deliberately NOT swallowed — a photo makes these large enough that
// hitting the storage quota is real, and the caller needs to know so it
// can tell the person instead of silently losing their change.
const persistMembers = () => localStorage.setItem(MEMBERS_KEY, JSON.stringify(boardMembers));
const persistSubmissions = () =>
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(boardSubmissions));

// One-time cleanup: this store briefly shipped with seeded cards (ids
// "board-1".."board-15") representing the school's real board at the time —
// strip them out of any browser that already persisted them, so every card
// going forward comes only from the Admin/Sub Admin page.
const SEED_MEMBER_IDS = new Set(Array.from({ length: 15 }, (_, i) => `board-${i + 1}`));
if (boardMembers.some((m) => SEED_MEMBER_IDS.has(m.id))) {
  const kept = boardMembers.filter((m) => !SEED_MEMBER_IDS.has(m.id));
  boardMembers.length = 0;
  boardMembers.push(...kept);
  persistMembers();
}

const today = () => new Date().toISOString().split("T")[0];

export const nextMemberId = () => `board-${Date.now()}`;
export const nextSubmissionId = () => `boards-${Date.now()}`;

// ---- Admin: direct actions, no approval needed ----
export const createMemberDirectly = (data) => {
  boardMembers.push({ id: nextMemberId(), ...data });
  persistMembers();
};

export const editMemberDirectly = (id, data) => {
  const m = boardMembers.find((x) => x.id === id);
  if (m) Object.assign(m, data);
  persistMembers();
};

export const deleteMemberDirectly = (id) => {
  const idx = boardMembers.findIndex((x) => x.id === id);
  if (idx !== -1) boardMembers.splice(idx, 1);
  persistMembers();
};

// ---- Sub Admin: proposals requiring Admin approval ----
const pushSubmission = (action, targetId, proposedData, requestedBy) => {
  boardSubmissions.push({
    id: nextSubmissionId(),
    action,
    targetId,
    proposedData,
    requestedBy,
    requestedAt: today(),
    status: "PENDING",
    decidedBy: null,
    decidedAt: null,
    rejectionNote: null,
  });
  persistSubmissions();
};

export const proposeCreate = (data, requestedBy) => pushSubmission("CREATE", null, data, requestedBy);
export const proposeEdit = (targetId, data, requestedBy) =>
  pushSubmission("EDIT", targetId, data, requestedBy);
export const proposeDelete = (targetId, requestedBy) =>
  pushSubmission("DELETE", targetId, null, requestedBy);

export const cancelSubmission = (id) => {
  const idx = boardSubmissions.findIndex((s) => s.id === id);
  if (idx !== -1) boardSubmissions.splice(idx, 1);
  persistSubmissions();
};

// ---- Admin: approve/reject a Sub Admin proposal ----
export const approveSubmission = (id, approverName) => {
  const s = boardSubmissions.find((x) => x.id === id);
  if (!s) return;

  if (s.action === "CREATE") {
    boardMembers.push({ id: nextMemberId(), ...s.proposedData });
  } else if (s.action === "EDIT") {
    const m = boardMembers.find((x) => x.id === s.targetId);
    if (m) Object.assign(m, s.proposedData);
  } else if (s.action === "DELETE") {
    const idx = boardMembers.findIndex((x) => x.id === s.targetId);
    if (idx !== -1) boardMembers.splice(idx, 1);
  }

  s.status = "APPROVED";
  s.decidedBy = approverName;
  s.decidedAt = today();
  persistMembers();
  persistSubmissions();
};

export const rejectSubmission = (id, approverName, note) => {
  const s = boardSubmissions.find((x) => x.id === id);
  if (!s) return;
  s.status = "REJECTED";
  s.decidedBy = approverName;
  s.decidedAt = today();
  s.rejectionNote = note;
  persistSubmissions();
};

export const subscribeToBoardMembers = (callback) => {
  const handler = (e) => {
    if (e.key !== MEMBERS_KEY && e.key !== SUBMISSIONS_KEY) return;
    const nextMembers = loadMembers();
    boardMembers.length = 0;
    boardMembers.push(...nextMembers);
    const nextSubs = loadSubmissions();
    boardSubmissions.length = 0;
    boardSubmissions.push(...nextSubs);
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};
