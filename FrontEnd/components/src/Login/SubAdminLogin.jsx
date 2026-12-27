import React, { useEffect, useState } from "react";
import LoginForm from "./LoginForm";
import { subAdmins, subscribeToSubAdmins } from "../AdminPortal/staffAccountsStore";
import { setLoggedInSubAdminId } from "../SubAdminPortal/session";

const SubAdminLogin = () => {
  const [, forceRender] = useState(0);
  // subAdmins is already active-only (server-enforced) — subscribe so a
  // revocation made elsewhere is reflected here without a manual refresh.
  useEffect(() => subscribeToSubAdmins(() => forceRender((n) => n + 1)), []);
  const activeSubAdmins = subAdmins;

  if (activeSubAdmins.length === 0) {
    return (
      <div className="login-page container">
        <h2>Sub Admin Login</h2>
        <p style={{ maxWidth: 420 }}>
          No sub admin accounts currently have access. Ask the School Office to create one
          or grant access from the Admin Dashboard&rsquo;s Sub Admin page.
        </p>
      </div>
    );
  }

  const resolveSubAdmin = (username) => {
    const match = activeSubAdmins.find(
      (sa) =>
        sa.email.toLowerCase() === username.trim().toLowerCase() ||
        sa.name.toLowerCase().includes(username.trim().toLowerCase()),
    );
    return (match || activeSubAdmins[0]).id;
  };

  return (
    <div className="login-page container">
      <h2>Sub Admin Login</h2>
      <LoginForm
        role="Sub Admin"
        redirectTo="/portal/subadmin/home"
        roleKey="subadmin"
        resolveAccountId={resolveSubAdmin}
        onBeforeNavigate={(username, accountId) => setLoggedInSubAdminId(accountId)}
      />
    </div>
  );
};

export default SubAdminLogin;
