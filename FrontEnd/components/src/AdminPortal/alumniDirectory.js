// Public "Alumni" page roster. Same create/edit/delete-with-approval shape
// as administrativeStaffDirectory.js: Admin's changes apply directly to
// `alumniProfiles`, Sub Admin's sit in `alumniSubmissions` as PENDING until
// Admin approves or rejects them. Both lists are localStorage-backed so a
// request made in one tab (Sub Admin) is visible for approval in another
// (Admin).
const ALUMNI_KEY = "hibs_alumni_profiles";
const SUBMISSIONS_KEY = "hibs_alumni_submissions";

const SEED_ALUMNI = [
  {
    id: "alum-1",
    name: "Nana Akosua Boateng",
    completionYear: "2015",
    bio: "Studying Medicine at the University of Ghana, Legon, after completing her A Levels at HIBS.",
    photoDataUrl: null,
  },
  {
    id: "alum-2",
    name: "Kwame Asante Darko",
    completionYear: "2018",
    bio: "Software engineer at a fintech startup in Accra, building payment systems for small businesses.",
    photoDataUrl: null,
  },
  {
    id: "alum-3",
    name: "Efua Mensah",
    completionYear: "2012",
    bio: "Practising lawyer in Kumasi, specialising in corporate and commercial law.",
    photoDataUrl: null,
  },
];

const loadAlumni = () => {
  try {
    const raw = localStorage.getItem(ALUMNI_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to seed
  }
  return SEED_ALUMNI;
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

export const alumniProfiles = loadAlumni();
export const alumniSubmissions = loadSubmissions();

// Deliberately NOT swallowed — a photo makes these large enough that
// hitting the storage quota is real, and the caller needs to know so it
// can tell the person instead of silently losing their change.
const persistAlumni = () => localStorage.setItem(ALUMNI_KEY, JSON.stringify(alumniProfiles));
const persistSubmissions = () =>
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(alumniSubmissions));

const today = () => new Date().toISOString().split("T")[0];

export const nextAlumniId = () => `alum-${Date.now()}`;
export const nextSubmissionId = () => `alums-${Date.now()}`;

// ---- Admin: direct actions, no approval needed ----
export const createAlumniDirectly = (data) => {
  alumniProfiles.push({ id: nextAlumniId(), ...data });
  persistAlumni();
};

export const editAlumniDirectly = (id, data) => {
  const m = alumniProfiles.find((x) => x.id === id);
  if (m) Object.assign(m, data);
  persistAlumni();
};

export const deleteAlumniDirectly = (id) => {
  const idx = alumniProfiles.findIndex((x) => x.id === id);
  if (idx !== -1) alumniProfiles.splice(idx, 1);
  persistAlumni();
};

// ---- Sub Admin: proposals requiring Admin approval ----
const pushSubmission = (action, targetId, proposedData, requestedBy) => {
  alumniSubmissions.push({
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
  const idx = alumniSubmissions.findIndex((s) => s.id === id);
  if (idx !== -1) alumniSubmissions.splice(idx, 1);
  persistSubmissions();
};

// ---- Admin: approve/reject a Sub Admin proposal ----
export const approveSubmission = (id, approverName) => {
  const s = alumniSubmissions.find((x) => x.id === id);
  if (!s) return;

  if (s.action === "CREATE") {
    alumniProfiles.push({ id: nextAlumniId(), ...s.proposedData });
  } else if (s.action === "EDIT") {
    const m = alumniProfiles.find((x) => x.id === s.targetId);
    if (m) Object.assign(m, s.proposedData);
  } else if (s.action === "DELETE") {
    const idx = alumniProfiles.findIndex((x) => x.id === s.targetId);
    if (idx !== -1) alumniProfiles.splice(idx, 1);
  }

  s.status = "APPROVED";
  s.decidedBy = approverName;
  s.decidedAt = today();
  persistAlumni();
  persistSubmissions();
};

export const rejectSubmission = (id, approverName, note) => {
  const s = alumniSubmissions.find((x) => x.id === id);
  if (!s) return;
  s.status = "REJECTED";
  s.decidedBy = approverName;
  s.decidedAt = today();
  s.rejectionNote = note;
  persistSubmissions();
};

export const subscribeToAlumniProfiles = (callback) => {
  const handler = (e) => {
    if (e.key !== ALUMNI_KEY && e.key !== SUBMISSIONS_KEY) return;
    const nextAlumni = loadAlumni();
    alumniProfiles.length = 0;
    alumniProfiles.push(...nextAlumni);
    const nextSubs = loadSubmissions();
    alumniSubmissions.length = 0;
    alumniSubmissions.push(...nextSubs);
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};
