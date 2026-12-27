// Resolves "the email or phone number someone typed into Forgot Password"
// to a real account record, scoped to whichever portal's login page they're
// on. Only covers the five roles that actually have an account list with
// contact info in this app's mock data (admin/subadmin/headmaster/accountant
// /teacher) — Student and Parent logins have no account records at all in
// this demo (ParentLogin redirects to a hardcoded child, StudentLogin has no
// id concept), so there's nothing to look up for them yet.
import { admin } from "../AdminPortal/mockData";
import { subAdmins, accountants } from "../AdminPortal/staffAccountsStore";
import { headmasters } from "../AdminPortal/headmastersStore";
import { teacherRecords, fullName } from "../AdminPortal/teacherData";

const norm = (s) => (s || "").trim().toLowerCase();

export const findAccountForRole = (role, contact) => {
  const needle = norm(contact);
  if (!needle) return null;

  switch (role) {
    case "admin":
      return norm(admin.email) === needle
        ? { role, accountId: "school-office", name: admin.name, email: admin.email }
        : null;

    case "subadmin": {
      // subAdmins is already active-only (server-enforced).
      const sa = subAdmins.find((x) => norm(x.email) === needle);
      return sa ? { role, accountId: sa.id, name: sa.name, email: sa.email } : null;
    }

    case "accountant": {
      const acc = accountants.find((x) => norm(x.email) === needle);
      return acc ? { role, accountId: acc.id, name: acc.name, email: acc.email } : null;
    }

    case "headmaster": {
      const hm = headmasters.find((x) => norm(x.email) === needle || norm(x.phone) === needle);
      return hm ? { role, accountId: hm.id, name: hm.name, email: hm.email } : null;
    }

    case "teacher": {
      const t = teacherRecords.find(
        (x) => x.status !== "INACTIVE" && (norm(x.email) === needle || norm(x.phone) === needle),
      );
      return t ? { role, accountId: t.id, name: fullName(t), email: t.email } : null;
    }

    default:
      return null;
  }
};
