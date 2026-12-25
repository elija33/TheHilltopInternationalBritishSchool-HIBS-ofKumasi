// Client-side stand-in for the spec's server-side session enforcement
// (PostgreSQL session table, Spring Session JDBC, GET /api/session, POST
// /api/session/keepalive, revocation, audit log). There is no backend
// anywhere in this project, so this module is NOT a real security boundary
// — a user can edit their own localStorage and bypass it entirely. It exists
// purely to drive the idle/absolute-timeout UX and to make role-disable take
// visible effect, the same way every other "store" in this app (see
// AdminPortal/applicationsStore.js) simulates a backend with localStorage.
//
// One session record per (role, accountId) rather than one per login/tab:
// this app already shares "who's logged in" for a role across every tab in
// the browser via a single localStorage id (see e.g. SubAdminPortal/session.js),
// so a second, tab-scoped session concept would just add bookkeeping without
// changing any real behaviour. The upshot is that multi-tab sync is nearly
// free — every tab's 1-second check reads the same shared record — and the
// spec's "revoke all of this account's other sessions" edge cases collapse
// to a single revoke, since there is only ever one session for an account.
import { subAdmins, accountants } from "../AdminPortal/staffAccountsStore";
import { headmasters } from "../AdminPortal/headmastersStore";
import { teacherRecords } from "../AdminPortal/teacherData";
import { IDLE_LIMITS_MS, ABSOLUTE_SESSION_MS, GRACE_MS } from "./config";

const SESSIONS_KEY = "hibs_portal_sessions";
const AUDIT_KEY = "hibs_portal_session_audit";

const loadSessions = () => {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — sessions just won't persist
    // across a reload, same degradation as every other store here.
  }
  return {};
};

let sessions = loadSessions();

const persistSessions = () => {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

const loadAudit = () => {
  try {
    const raw = localStorage.getItem(AUDIT_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
};

export const auditLog = loadAudit();

const persistAudit = () => {
  try {
    // Keep the log from growing without bound in a long-lived demo tab.
    if (auditLog.length > 500) auditLog.splice(0, auditLog.length - 500);
    localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLog));
  } catch {
    // ignore
  }
};

// Deliberately only {type, role, accountId, sessionKey, at, reason} — never
// grade/fee/record contents, per the spec's audit-log requirement.
const addAuditEntry = (type, { role, accountId, reason } = {}) => {
  auditLog.push({ type, role, accountId: accountId ?? null, reason: reason ?? null, at: Date.now() });
  persistAudit();
};

const sessionKey = (role, accountId) => `${role}:${accountId}`;

export const isAccountActive = (role, accountId) => {
  switch (role) {
    case "admin":
      // Single "School Office" account in this demo — nothing to disable.
      return true;
    case "subadmin":
      return subAdmins.some((sa) => sa.id === accountId && sa.status === "ACTIVE");
    case "accountant":
      return accountants.some((a) => a.id === accountId && a.status === "ACTIVE");
    case "headmaster":
      // Headmasters have no disable toggle in this app — existing is active.
      return headmasters.some((hm) => hm.id === accountId);
    case "teacher":
      return teacherRecords.some((t) => t.id === accountId && t.status !== "INACTIVE");
    default:
      return false;
  }
};

// Creates the session record if missing, or returns the existing one
// untouched. Called on portal-layout mount — in this app, "landing on the
// portal with a valid account" IS the login event, since there's no server
// round trip to hook a real login into.
export const ensureSession = (role, accountId) => {
  const key = sessionKey(role, accountId);
  // A revoked record must NOT be reused — reaching the portal layout again
  // (even via the click-through "login") is a new login event and deserves
  // a fresh session, otherwise a single revoke (idle timeout, disable,
  // logout) permanently soft-locks that role+account out forever.
  if (!sessions[key] || sessions[key].revokedAt) {
    const now = Date.now();
    sessions[key] = {
      role,
      accountId,
      createdAt: now,
      lastActivityAt: now,
      absoluteExpiresAt: now + ABSOLUTE_SESSION_MS,
      revokedAt: null,
      revokeReason: null,
    };
    persistSessions();
    addAuditEntry("LOGIN", { role, accountId });
  }
  return sessions[key];
};

export const touchSession = (role, accountId) => {
  const key = sessionKey(role, accountId);
  const record = sessions[key];
  if (!record || record.revokedAt) return;
  record.lastActivityAt = Date.now();
  persistSessions();
};

export const revokeSession = (role, accountId, reason) => {
  const key = sessionKey(role, accountId);
  const record = sessions[key];
  if (!record || record.revokedAt) return;
  record.revokedAt = Date.now();
  record.revokeReason = reason;
  persistSessions();
  addAuditEntry(reason === "USER_LOGOUT" ? "LOGOUT" : "SESSION_REVOKED", { role, accountId, reason });
};

// Re-reads account status fresh every call (role-reread-per-request
// semantics from the spec) so a disable from the Admin portal takes effect
// on this tab's very next 1-second check, not just on next login.
export const checkSession = (role, accountId) => {
  const key = sessionKey(role, accountId);
  const record = sessions[key];
  if (!record || record.revokedAt) return { ok: false, reason: "REVOKED" };

  if (!isAccountActive(role, accountId)) {
    revokeSession(role, accountId, "ACCOUNT_DISABLED");
    return { ok: false, reason: "ACCOUNT_DISABLED" };
  }

  const now = Date.now();
  if (now > record.absoluteExpiresAt + GRACE_MS) {
    revokeSession(role, accountId, "ABSOLUTE_TIMEOUT");
    addAuditEntry("SESSION_ABSOLUTE_EXPIRED", { role, accountId });
    return { ok: false, reason: "ABSOLUTE_TIMEOUT" };
  }

  const idleLimit = IDLE_LIMITS_MS[role] ?? IDLE_LIMITS_MS.admin;
  const idleElapsed = now - record.lastActivityAt;
  if (idleElapsed > idleLimit + GRACE_MS) {
    revokeSession(role, accountId, "IDLE_TIMEOUT");
    addAuditEntry("SESSION_IDLE_EXPIRED", { role, accountId });
    return { ok: false, reason: "IDLE_TIMEOUT" };
  }

  return { ok: true, record, idleElapsed, idleLimit };
};

// Cross-tab sync: every tab's own 1-second interval already re-reads this
// module's in-memory `sessions`, so this just needs to keep that in-memory
// copy fresh when ANOTHER tab writes to localStorage (same-tab writes don't
// fire "storage" at all, which is fine — this tab already has the latest
// value from making the write itself).
export const subscribeToSessions = (callback) => {
  const handler = (e) => {
    if (e.key !== SESSIONS_KEY) return;
    sessions = loadSessions();
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};
