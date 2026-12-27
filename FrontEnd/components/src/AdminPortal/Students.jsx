import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { students, subscribeToStudents } from "./mockData";
import { CLASS_LIST } from "./teacherData";

const Students = ({ basePath = "/portal/admin" }) => {
  const navigate = useNavigate();
  const [, forceRender] = useState(0);
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("ALL");

  useEffect(() => subscribeToStudents(() => forceRender((n) => n + 1)), []);

  const filtered = students.filter(
    (s) =>
      (classFilter === "ALL" || s.class === classFilter) &&
      `${s.name} ${s.class} ${s.id || ""}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  return (
    <div>
      <div
        className="admin-section-card"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>Students</h2>
          <p
            style={{
              fontSize: "0.85rem",
              color: "var(--muted)",
              margin: "0.3rem 0 0",
            }}
          >
            {students.length} student{students.length === 1 ? "" : "s"} on file.
          </p>
        </div>
        <button
          className="portal-link-btn"
          onClick={() => navigate(`${basePath}/students/new`)}
        >
          New Student
        </button>
      </div>

      <div className="portal-toolbar">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div>
            <label htmlFor="student-search">Search</label>
            <input
              id="student-search"
              className="portal-select"
              type="text"
              placeholder="Student ID, Name, or Class"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ minWidth: "220px" }}
            />
          </div>
          <div>
            <label htmlFor="student-class-filter">Class</label>
            <select
              id="student-class-filter"
              className="portal-select"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="ALL">All classes</option>
              {CLASS_LIST.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="admin-section-card">
        {filtered.length === 0 ? (
          <p className="portal-empty">No students match your search.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.name}>
                    <td style={{ fontFamily: "monospace" }}>{s.id || "—"}</td>
                    <td>{s.name}</td>
                    <td>{s.class}</td>
                    <td>
                      <span
                        className={`portal-badge ${
                          s.status === "active"
                            ? "status-present"
                            : "status-not_recorded"
                        }`}
                      >
                        {s.status === "active" ? "Active" : "Past student"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Students;
