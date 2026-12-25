import React, { useEffect, useState } from "react";
import { subAdminAccounts } from "./staffAccountsStore";

const subAdmins = subAdminAccounts.all;

const SubAdmins = () => {
  const [, forceRender] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => subAdminAccounts.subscribeAll(() => forceRender((n) => n + 1)), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email) return;
    setError("");
    try {
      await subAdminAccounts.create({ name, email });
      setName("");
      setEmail("");
      setAdded(true);
    } catch (err) {
      setError(err.message || "Couldn't create that sub admin. Please try again.");
    }
  };

  const toggleStatus = async (sa) => {
    setError("");
    setBusyId(sa.id);
    try {
      await subAdminAccounts.toggleStatus(sa.id, sa.status === "ACTIVE" ? "INACTIVE" : "ACTIVE");
    } catch (err) {
      setError(err.message || "Couldn't update that account.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <form className="admin-section-card" onSubmit={handleSubmit}>
        <h2>New Sub Admin</h2>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1rem" }}>
          Sub admins can only create and view Students — nothing else in this dashboard is
          available to them.
        </p>
        <div className="portal-field">
          <label htmlFor="subadmin-name">Full name</label>
          <input
            id="subadmin-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setAdded(false);
            }}
            placeholder="e.g. Linda Owusu"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="subadmin-email">Email</label>
          <input
            id="subadmin-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setAdded(false);
            }}
            placeholder="name@hibs.edu.gh"
          />
        </div>
        {error && <p className="portal-notice">{error}</p>}
        <button type="submit" className="portal-link-btn">
          Create sub admin
        </button>
        {added && <p className="portal-success">Sub admin created and granted access.</p>}
      </form>

      <div className="admin-section-card">
        <h2>Existing Sub Admins</h2>
        {subAdmins.length === 0 ? (
          <p className="portal-empty">No sub admins yet.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {subAdmins.map((sa) => (
                  <tr key={sa.id}>
                    <td>{sa.name}</td>
                    <td>{sa.email}</td>
                    <td>
                      <span
                        className={`portal-badge ${
                          sa.status === "ACTIVE" ? "status-present" : "status-not_recorded"
                        }`}
                      >
                        {sa.status === "ACTIVE" ? "Access granted" : "Access revoked"}
                      </span>
                    </td>
                    <td>{sa.createdAt}</td>
                    <td>
                      <button
                        className="portal-link-btn"
                        style={{
                          background: sa.status === "ACTIVE" ? "#9a1c1c" : "#179636",
                        }}
                        disabled={busyId === sa.id}
                        onClick={() => toggleStatus(sa)}
                      >
                        {sa.status === "ACTIVE" ? "Revoke access" : "Grant access"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: "0.75rem" }}>
          Revoking access here immediately signs them out of the Sub Admin portal — they
          won&rsquo;t be able to log in again, or stay logged in, until access is granted
          back.
        </p>
      </div>
    </div>
  );
};

export default SubAdmins;
