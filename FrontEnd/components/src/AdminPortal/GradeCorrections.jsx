import React, { useEffect, useState } from "react";
import { pendingCorrections, resolveCorrection, rejectCorrection, subscribeToGradeCorrections } from "./gradeCorrectionsStore";
import { admin } from "./mockData";

const GradeCorrections = () => {
  const [, forceRender] = useState(0);
  const [resolved, setResolved] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => subscribeToGradeCorrections(() => forceRender((n) => n + 1)), []);

  const approve = async (c) => {
    try {
      await resolveCorrection(c.id, admin.name);
      setResolved((prev) => [{ ...c, decision: "APPROVED" }, ...prev]);
    } catch (err) {
      setError(err.message || "Couldn't apply that correction.");
    }
  };

  const reject = async (c) => {
    await rejectCorrection(c.id);
    setResolved((prev) => [{ ...c, decision: "REJECTED" }, ...prev]);
  };

  return (
    <div>
      <div className="admin-section-card">
        <h2>Pending requests</h2>
        {error && <p className="portal-notice">{error}</p>}
        {pendingCorrections.length === 0 ? (
          <p className="portal-empty">No grade correction requests are waiting.</p>
        ) : (
          pendingCorrections.map((c) => (
            <div
              key={c.id}
              style={{
                borderTop: "1px solid #eef1ee",
                padding: "1rem 0",
              }}
            >
              <div className="portal-subject-header">
                <h3>
                  {c.student} &middot; {c.subject} ({c.class})
                </h3>
              </div>
              <p style={{ margin: "0 0 0.4rem" }}>
                <strong>{c.assessment}</strong>: {c.currentValue} &rarr;{" "}
                {c.requestedValue}
              </p>
              <p style={{ margin: "0 0 0.4rem", color: "var(--muted)", fontSize: "0.88rem" }}>
                Requested by {c.requestedBy}: &ldquo;{c.reason}&rdquo;
              </p>
              <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.6rem" }}>
                <button className="portal-link-btn" onClick={() => approve(c)}>
                  Approve
                </button>
                <button
                  className="portal-link-btn"
                  style={{ background: "#9a1c1c" }}
                  onClick={() => reject(c)}
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {resolved.length > 0 && (
        <div className="admin-section-card">
          <h2>Resolved this session</h2>
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Subject</th>
                  <th>Decision</th>
                </tr>
              </thead>
              <tbody>
                {resolved.map((c) => (
                  <tr key={c.id}>
                    <td>{c.student}</td>
                    <td>{c.subject}</td>
                    <td>
                      <span
                        className={`portal-badge ${
                          c.decision === "APPROVED" ? "status-present" : "status-absent"
                        }`}
                      >
                        {c.decision === "APPROVED" ? "Approved" : "Rejected"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: "0.75rem" }}>
            Approving applies the corrected mark directly to the student&rsquo;s record and
            the family&rsquo;s portal view — never the reason or who made the change, which
            stays here in the admin view only.
          </p>
        </div>
      )}
    </div>
  );
};

export default GradeCorrections;
