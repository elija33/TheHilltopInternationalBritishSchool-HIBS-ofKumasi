import React, { useEffect, useState } from "react";
import LoginForm from "./LoginForm";
import { accountants, subscribeToAccountants } from "../AdminPortal/staffAccountsStore";
import { setLoggedInAccountantId } from "../AccountantPortal/session";

const AccountantLogin = () => {
  const [, forceRender] = useState(0);
  // accountants is already active-only (server-enforced) — subscribe so a
  // revocation made elsewhere is reflected here without a manual refresh.
  useEffect(() => subscribeToAccountants(() => forceRender((n) => n + 1)), []);
  const activeAccountants = accountants;

  if (activeAccountants.length === 0) {
    return (
      <div className="login-page container">
        <h2>Accountant Login</h2>
        <p style={{ maxWidth: 420 }}>
          No accountant accounts currently have access. Ask the School Office to create
          one or grant access from the Admin Dashboard&rsquo;s Accountants page.
        </p>
      </div>
    );
  }

  const resolveAccountant = (username) => {
    const match = activeAccountants.find(
      (a) =>
        a.email.toLowerCase() === username.trim().toLowerCase() ||
        a.name.toLowerCase().includes(username.trim().toLowerCase()),
    );
    return (match || activeAccountants[0]).id;
  };

  return (
    <div className="login-page container">
      <h2>Accountant Login</h2>
      <LoginForm
        role="Accountant"
        redirectTo="/portal/accountant/home"
        roleKey="accountant"
        resolveAccountId={resolveAccountant}
        onBeforeNavigate={(username, accountId) => setLoggedInAccountantId(accountId)}
      />
    </div>
  );
};

export default AccountantLogin;
