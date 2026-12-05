// Shared logout sequence for every portal (replaces each layout's old
// `onClick={() => navigate("/")}`, which didn't clear anything). Cross-tab
// sync for the resulting logout doesn't need its own channel: revokeSession
// already persists to localStorage, and every other open tab's
// useIdleSession is already subscribed to that store's "storage" event (the
// same convention every other store in this app uses, e.g.
// AdminPortal/applicationsStore.js) and re-checks immediately on it — so the
// moment one tab revokes the shared session, every other tab for that role
// notices within the same tick, with no separate broadcast needed.
import { revokeSession } from "./sessionStore";
import { runBeforeSessionEnd } from "./draftSave";
import { LOGIN_PATHS } from "./config";
import { clearLoggedInSubAdminId } from "../SubAdminPortal/session";
import { clearLoggedInAccountantId } from "../AccountantPortal/session";
import { clearLoggedInHeadmasterId } from "../HeadmasterPortal/session";
import { clearLoggedInTeacherId } from "../TeacherPortal/session";

const CLEAR_LOGIN_ID = {
  subadmin: clearLoggedInSubAdminId,
  accountant: clearLoggedInAccountantId,
  headmaster: clearLoggedInHeadmasterId,
  teacher: clearLoggedInTeacherId,
  // Admin has no persisted login id in this demo (single "School Office"
  // account) — nothing to clear beyond the session record itself.
  admin: () => {},
};

export const performLogout = async ({ role, accountId, reason, navigate }) => {
  await runBeforeSessionEnd();
  revokeSession(role, accountId, reason);
  (CLEAR_LOGIN_ID[role] || (() => {}))();
  const suffix = reason && reason !== "USER_LOGOUT" ? `?reason=${reason}` : "";
  navigate(`${LOGIN_PATHS[role] || "/"}${suffix}`);
};
