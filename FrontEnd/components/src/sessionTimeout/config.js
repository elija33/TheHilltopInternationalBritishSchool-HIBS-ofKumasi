// Tunables for the idle-timeout system. Kept in one place so the limits in
// the spec ("10 min for admins/sub-admins/headmasters/accountants, 20 min
// for teachers, 1 min warning, 10h absolute cap") are easy to audit.
export const IDLE_LIMITS_MS = {
  admin: 10 * 60 * 1000,
  subadmin: 10 * 60 * 1000,
  headmaster: 10 * 60 * 1000,
  accountant: 10 * 60 * 1000,
  teacher: 20 * 60 * 1000,
};

export const WARNING_BEFORE_MS = 60 * 1000;
export const ABSOLUTE_SESSION_MS = 10 * 60 * 60 * 1000;

// Applied on top of the idle/absolute limits before actually logging out,
// so a tab that was briefly unable to run its 1s check (laptop lid closed,
// throttled background tab, etc.) doesn't get logged out purely for having
// missed a tick or two.
export const GRACE_MS = 60 * 1000;

export const LOGIN_PATHS = {
  admin: "/login/admin",
  subadmin: "/login/subadmin",
  headmaster: "/login/headmaster",
  accountant: "/login/accountant",
  teacher: "/login/teacher",
};

export const LOGOUT_REASON_MESSAGES = {
  IDLE_TIMEOUT: "You were signed out after a period of inactivity.",
  ABSOLUTE_TIMEOUT: "Your session expired after 10 hours and you need to sign in again.",
  ACCOUNT_DISABLED: "Your access was turned off by the School Office. Contact them if this is unexpected.",
  REVOKED: "You were signed out because your access was changed. Please sign in again.",
  USER_LOGOUT: null,
  OTHER_TAB_LOGOUT: null,
};
