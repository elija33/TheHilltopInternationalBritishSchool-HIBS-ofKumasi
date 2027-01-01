// Parent accounts created via /apply/account/:type. There's no backend for
// this flow (same as every other "login" in this app — see TeacherLogin,
// HeadmasterLogin, etc.), so this can't do real server-side password
// hashing. It does hash with SHA-256 before the password ever reaches
// localStorage, though, so it isn't sitting there in plain text for
// anyone with devtools (or an XSS bug) to read straight off the account
// record — that's a harm-reduction measure for this mock tier, not a
// substitute for real backend auth.
const KEY = "hibs_applicant_accounts";

export const hashPassword = async (password) => {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled.
  }
  return [];
};

export const applicantAccounts = load();

const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(applicantAccounts));
  } catch {
    // Account still works for this tab's session even if it can't persist.
  }
};

export const findAccountByEmail = (email) =>
  applicantAccounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());

export const createAccount = async (data) => {
  const { password, ...rest } = data;
  applicantAccounts.push({ ...rest, passwordHash: await hashPassword(password) });
  persist();
};

export const verifyPassword = async (account, password) =>
  account.passwordHash === (await hashPassword(password));
