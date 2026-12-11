// Client-side stand-in for a real password/credential service — there is no
// backend anywhere in this project (see sessionTimeout/sessionStore.js for
// the same caveat applied to sessions), so this is NOT real security: a
// user can read or edit their own localStorage and see/replace passwords in
// plain text. It exists purely so "forgot password" has something real to
// do in this demo.
//
// Login otherwise stays exactly as it always has been in this app (any
// username/password gets you in — see Login/LoginForm.jsx) UNLESS an
// account has gone through "forgot password" at least once, at which point
// its real/temporary password starts being checked. That's what makes the
// temporary-password-forces-a-reset flow meaningful without having to bolt
// real password enforcement onto every account that never asked for it.
const CREDENTIALS_KEY = "hibs_account_credentials";

const loadCredentials = () => {
  try {
    const raw = localStorage.getItem(CREDENTIALS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — behaves as if no account has
    // ever used "forgot password", which just means logins aren't checked.
  }
  return {};
};

let credentials = loadCredentials();

const persist = () => {
  try {
    localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(credentials));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

const key = (role, accountId) => `${role}:${accountId}`;

const TEMP_PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I — easier to type

const generateTemporaryPassword = () => {
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += TEMP_PASSWORD_CHARS[Math.floor(Math.random() * TEMP_PASSWORD_CHARS.length)];
  }
  return out;
};

// Returns the temporary password so the caller can "send" it — in this demo,
// that means showing it on screen, since there's no real email service.
export const issueTemporaryPassword = (role, accountId) => {
  const tempPassword = generateTemporaryPassword();
  credentials[key(role, accountId)] = { password: tempPassword, mustReset: true };
  persist();
  return tempPassword;
};

export const setNewPassword = (role, accountId, newPassword) => {
  credentials[key(role, accountId)] = { password: newPassword, mustReset: false };
  persist();
};

// No record at all = this account has never touched the password system,
// so login stays click-through, same as every account in this demo always
// has been. Once a record exists, the password is actually checked.
export const checkLoginPassword = (role, accountId, enteredPassword) => {
  const record = credentials[key(role, accountId)];
  if (!record) return { ok: true, mustReset: false };
  return { ok: record.password === enteredPassword, mustReset: record.mustReset };
};
