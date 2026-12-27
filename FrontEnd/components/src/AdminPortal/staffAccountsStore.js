// Sub Admin and Accountant accounts. Backed by the real API (see
// /BackEnd) so revoking access is enforced server-side — the actual bug
// this closes: today, revoking only mutated an in-memory array for the
// current tab, so reloading the page re-seeded it from a hardcoded
// literal and silently restored a revoked account's access.
//
// Two remote stores per role, same public/admin-key split as
// whyHibsPhotos.js: login screens only ever need the ACTIVE list and must
// work without an admin key; the Admin management screens need every
// status so a revoked account can be found again and re-granted.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch } from "../apiClient.js";

const createStaffAccountStore = (role) => {
  const activeStore = createRemoteListStore(() => apiGet(`/api/staff-accounts?role=${role}`));
  const allStore = createRemoteListStore(() => apiGet(`/api/staff-accounts/all?role=${role}`));

  const refreshBoth = () => Promise.all([activeStore.hydrate(), allStore.hydrate()]);

  const create = async ({ name, email }) => {
    const created = await apiPost(`/api/staff-accounts?role=${role}`, { name, email });
    await refreshBoth();
    return created;
  };

  const toggleStatus = async (id, status) => {
    await apiPatch(`/api/staff-accounts/${id}`, { status });
    await refreshBoth();
  };

  return {
    active: activeStore.items,
    subscribeActive: activeStore.subscribe,
    all: allStore.items,
    subscribeAll: allStore.subscribe,
    create,
    toggleStatus,
  };
};

export const subAdminAccounts = createStaffAccountStore("sub_admin");
export const accountantAccounts = createStaffAccountStore("accountant");

// Active-only, matching what logins and "forgot password" resolution
// always needed — same names as the old mockData.js exports.
export const subAdmins = subAdminAccounts.active;
export const accountants = accountantAccounts.active;
export const subscribeToSubAdmins = subAdminAccounts.subscribeActive;
export const subscribeToAccountants = accountantAccounts.subscribeActive;
