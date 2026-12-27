import React, { useEffect, useState } from "react";
import { parents, subscribeToParents } from "../AdminPortal/mockData";
import {
  accountRequests,
  submitAccountRequest,
  cancelAccountRequest,
  subscribeToAccountRequests,
} from "../AdminPortal/accountRequestsStore";
import { CLASS_LIST } from "../AdminPortal/teacherData";
import { getCurrentSubAdmin } from "./useCurrentSubAdmin";

const Parents = () => {
  const subAdmin = getCurrentSubAdmin();
  const [, forceRender] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [childName, setChildName] = useState("");
  const [childClass, setChildClass] = useState(CLASS_LIST[0]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => subscribeToAccountRequests(() => forceRender((n) => n + 1)), []);
  useEffect(() => subscribeToParents(() => forceRender((n) => n + 1)), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email) return;
    if (!childName.trim()) {
      setError("Enter the child's name — it's required to link the parent account.");
      return;
    }
    try {
      await submitAccountRequest({
        type: "PARENT",
        proposedData: {
          name,
          email,
          phone,
          childName,
          childClass,
          children: [childName],
        },
        requestedBy: subAdmin ? subAdmin.name : "Sub Admin",
      });
      setName("");
      setEmail("");
      setPhone("");
      setChildName("");
      setChildClass(CLASS_LIST[0]);
      setSubmitted(true);
      setError("");
    } catch (err) {
      setError(err.message || "Couldn't submit that request.");
    }
  };

  const myPending = accountRequests.filter((r) => r.type === "PARENT");

  const cancelRequest = async (id) => {
    try {
      await cancelAccountRequest(id);
    } catch (err) {
      setError(err.message || "Couldn't cancel that request.");
    }
  };

  return (
    <div>
      <form className="admin-section-card" onSubmit={handleSubmit}>
        <h2>New Parent</h2>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1rem" }}>
          New parent accounts need headmaster approval before they take effect.
        </p>
        <div className="portal-field">
          <label htmlFor="parent-name">Full name</label>
          <input
            id="parent-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSubmitted(false);
            }}
            placeholder="e.g. Mrs. Abena Darko"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="parent-email">Email</label>
          <input
            id="parent-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSubmitted(false);
            }}
            placeholder="parent@gmail.com"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="parent-phone">
            Phone <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
          </label>
          <input
            id="parent-phone"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setSubmitted(false);
            }}
            placeholder="024 123 4567"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="parent-child">Child&rsquo;s name</label>
          <input
            id="parent-child"
            value={childName}
            onChange={(e) => {
              setChildName(e.target.value);
              setSubmitted(false);
              setError("");
            }}
            placeholder="e.g. Kofi Darko"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="parent-child-class">Child&rsquo;s class</label>
          <select
            id="parent-child-class"
            className="portal-select"
            value={childClass}
            onChange={(e) => {
              setChildClass(e.target.value);
              setSubmitted(false);
            }}
          >
            {CLASS_LIST.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        {error && <p className="portal-notice">{error}</p>}
        <button type="submit" className="portal-link-btn">
          Submit for approval
        </button>
        {submitted && <p className="portal-success">Submitted — waiting on headmaster approval.</p>}
      </form>

      {myPending.length > 0 && (
        <div className="admin-section-card">
          <h2>Your pending requests</h2>
          {myPending.map((r) => (
            <div
              key={r.id}
              style={{
                borderTop: "1px solid #eef1ee",
                padding: "0.85rem 0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.5rem",
              }}
            >
              <div>
                <strong>{r.proposedData.name}</strong>
                <span style={{ marginLeft: "0.5rem", fontSize: "0.85rem", color: "var(--muted)" }}>
                  {r.proposedData.childName} &middot; {r.proposedData.childClass}
                </span>
                <span className="portal-badge status-late" style={{ marginLeft: "0.5rem" }}>
                  Pending headmaster approval
                </span>
              </div>
              <button className="portal-link-btn" onClick={() => cancelRequest(r.id)}>
                Cancel request
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="admin-section-card">
        <h2>Existing Parents</h2>
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Children</th>
                <th>Class</th>
              </tr>
            </thead>
            <tbody>
              {parents.map((p) => (
                <tr key={p.name}>
                  <td>{p.name}</td>
                  <td>{p.email}</td>
                  <td>{p.phone || "—"}</td>
                  <td>{p.children.length > 0 ? p.children.join(", ") : "—"}</td>
                  <td>{p.childClass || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Parents;
