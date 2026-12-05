import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LOGOUT_REASON_MESSAGES } from "../sessionTimeout/config";

const LoginForm = ({ role = "User", redirectTo = "/", onBeforeNavigate }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const logoutNotice = LOGOUT_REASON_MESSAGES[searchParams.get("reason")];

  const handleSubmit = (e) => {
    e.preventDefault();
    // Placeholder behaviour: in real app, call API and handle auth
    console.log("Login attempt", { role, username });
    if (onBeforeNavigate) onBeforeNavigate(username);
    navigate(redirectTo);
  };

  const title = `Log Into The Hilltop ${role} Portal`;

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <div className="login-card-title">{title}</div>

      {logoutNotice && <p className="login-logout-notice">{logoutNotice}</p>}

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
        <a href="#forgot-password">Forgot password</a>
      </div>
    </form>
  );
};

export default LoginForm;
