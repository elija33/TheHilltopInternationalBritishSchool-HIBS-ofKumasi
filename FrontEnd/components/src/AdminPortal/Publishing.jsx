import React, { useEffect, useState } from "react";
import { getPublishingStatusList } from "./publishingStatus";
import { subscribeToGradeSubmissions } from "./gradeSubmissions";

// Read-only — the real "published" flag families see is set by the
// Headmaster's grade approval (gradeSubmissions.js), not by a toggle here.
// This used to be its own disconnected switch that nothing downstream ever
// read and that reset on every reload; it's now just an accurate window
// into the real pipeline.
const Publishing = () => {
  const [, forceRender] = useState(0);

  useEffect(() => subscribeToGradeSubmissions(() => forceRender((n) => n + 1)), []);

  const rows = getPublishingStatusList();

  return (
    <div className="admin-section-card">
      <h2>Publishing status by subject</h2>
      <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1rem" }}>
        A subject becomes visible to its students and parents once a teacher submits
        it and the Headmaster approves it — see Grade Submissions in the Headmaster
        Portal. This view only reflects that real status; there's no separate publish
        step here.
      </p>
      <div className="portal-table-wrap">
        <table className="portal-table">
          <thead>
            <tr>
              <th>Class</th>
              <th>Subject</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.class}</td>
                <td>{r.subject}</td>
                <td>
                  <span
                    className={`portal-badge ${
                      r.published ? "status-present" : "status-not_recorded"
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Publishing;
