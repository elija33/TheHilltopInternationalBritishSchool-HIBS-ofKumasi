import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LOGOUT_REASON_MESSAGES } from "../sessionTimeout/config";
import { checkLoginPassword, issueTemporaryPassword, setNewPassword } from "../auth/credentialsStore";
import { findAccountForRole } from "../auth/accountDirectory";

// `roleKey` + `resolveAccountId` are only passed by the five portals that
// have a real account list with contact info (admin/subadmin/headmaster
// /accountant/teacher — see auth/accountDirectory.js). Student and Parent
// logins omit them, which keeps those two exactly as they were: a plain
// click-through form with no password checking and an inert "Forgot
// password" link, since there's no account record to look one up against.
const LoginForm = ({
  role = "User",
  redirectTo = "/",
  onBeforeNavigate,
  roleKey,
  resolveAccountId,
}) => {
  const [mode, setMode] = useState("login"); // "login" | "forgot" | "sent" | "setpassword"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [contact, setContact] = useState("");
  const [forgotResult, setForgotResult] = useState(null);
  const [pendingAccount, setPendingAccount] = useState(null);
  const [newPasswordValue, setNewPasswordValue] = useState("");
  const [confirmPasswordValue, setConfirmPasswordValue] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const logoutNotice = LOGOUT_REASON_MESSAGES[searchParams.get("reason")];

  const supportsPasswordReset = Boolean(roleKey && resolveAccountId);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const accountId = resolveAccountId ? resolveAccountId(username) : null;

    if (supportsPasswordReset && accountId) {
      const result = checkLoginPassword(roleKey, accountId, password);
      if (!result.ok) {
        setError("Incorrect password.");
        return;
      }
      if (result.mustReset) {
        setPendingAccount({ accountId, username });
        setMode("setpassword");
        return;
      }
    }

    if (onBeforeNavigate) onBeforeNavigate(username, accountId);
    navigate(redirectTo);
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    const account = supportsPasswordReset ? findAccountForRole(roleKey, contact) : null;
    if (account) {
      const tempPassword = issueTemporaryPassword(account.role, account.accountId);
      setForgotResult({ tempPassword, email: account.email });
    } else {
      setForgotResult(null);
    }
    setMode("sent");
  };

  const handleSetPasswordSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (newPasswordValue.length < 6) {
      setError("Your new password must be at least 6 characters.");
      return;
    }
    if (newPasswordValue !== confirmPasswordValue) {
      setError("Those passwords don't match.");
      return;
    }
    setNewPassword(roleKey, pendingAccount.accountId, newPasswordValue);
    if (onBeforeNavigate) onBeforeNavigate(pendingAccount.username, pendingAccount.accountId);
    navigate(redirectTo);
  };

  const title = `Log Into The Hilltop ${role} Portal`;

  if (mode === "setpassword") {
    return (
      <form className="login-form" onSubmit={handleSetPasswordSubmit}>
        <div className="login-card-title">Set a new password</div>
        <p className="login-helper-text">
          You signed in with a temporary password. Choose a new password to finish signing in.
        </p>
        {error && <p className="login-logout-notice">{error}</p>}
        <div className="form-group">
          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            type="password"
            value={newPasswordValue}
            onChange={(e) => setNewPasswordValue(e.target.value)}
            placeholder="At least 6 characters"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="confirm-password">Confirm new password</label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPasswordValue}
            onChange={(e) => setConfirmPasswordValue(e.target.value)}
            placeholder="Re-enter new password"
            required
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Set password and continue
          </button>
        </div>
      </form>
    );
  }

  if (mode === "forgot") {
    return (
      <form className="login-form" onSubmit={handleForgotSubmit}>
        <div className="login-card-title">Reset your password</div>
        <p className="login-helper-text">
          Enter the email or phone number on your account. If it matches one, we&rsquo;ll send a
          temporary password to it.
        </p>
        <div className="form-group">
          <label htmlFor="contact">Email or phone number</label>
          <input
            id="contact"
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Enter email or phone number"
            required
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Send temporary password
          </button>
        </div>
        <div className="form-links">
          <a
            href="#back-to-login"
            onClick={(e) => {
              e.preventDefault();
              setMode("login");
            }}
          >
            Back to login
          </a>
        </div>
      </form>
    );
  }

  if (mode === "sent") {
    return (
      <div className="login-form">
        <div className="login-card-title">Check your email</div>
        <p className="login-helper-text">
          If an account exists with that email or phone number, a temporary password has been
          sent to the email on file.
        </p>
        {forgotResult && (
          <div className="login-demo-temp-password">
            <strong>Demo mode — there's no real email server here,</strong> so instead of
            emailing {forgotResult.email}, here's the temporary password directly:
            <div className="login-demo-temp-password-value">{forgotResult.tempPassword}</div>
            Sign in with it below — you'll be asked to set a real password right after.
          </div>
        )}
        <div className="form-actions">
          <button type="button" className="btn btn-primary" onClick={() => setMode("login")}>
            Back to login
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <div className="login-card-title">{title}</div>

      {logoutNotice && <p className="login-logout-notice">{logoutNotice}</p>}
      {error && <p className="login-logout-notice">{error}</p>}

      <div className="form-group">
        <label htmlFor="username">Username</label>
        <input
          id="username"
          name="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter username"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          required
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Log In
        </button>
      </div>

      <div className="form-links">
        <a href="#forgot-username">Forgot username</a>
        <span> </span>
        {supportsPasswordReset ? (
          <a
            href="#forgot-password"
            onClick={(e) => {
              e.preventDefault();
              setError("");
              setContact("");
              setForgotResult(null);
              setMode("forgot");
            }}
          >
            Forgot password
          </a>
        ) : (
          <a href="#forgot-password">Forgot password</a>
        )}
      </div>
    </form>
  );
};

export default LoginForm;
