import React, { useEffect, useState } from "react";
import { getCurrentStudent } from "./useCurrentStudent";
import { getStudentRecord, subscribeToStudentRecords } from "./studentRecords";
import { apiFileUrl } from "../apiClient.js";

const DocumentLink = ({ subject }) => {
  const [state, setState] = useState("idle");
  const [refreshing, setRefreshing] = useState(false);

  // A real uploaded-and-converted PDF (see TeacherPortal/syllabusFile.js)
  // opens for real; older demo entries with no actual file fall back to
  // the simulated link behaviour below.
  if (subject.documentDataUrl) {
    return (
      <a href={apiFileUrl(subject.documentDataUrl)} target="_blank" rel="noreferrer" className="portal-link-btn">
        Open document
      </a>
    );
  }

  const handleOpen = (e) => {
    e.preventDefault();
    if (subject.expired && state !== "refreshed") {
      setRefreshing(true);
      // Simulates fetching a fresh signed URL instead of showing a broken file.
      setTimeout(() => {
        setRefreshing(false);
        setState("refreshed");
      }, 900);
      return;
    }
    window.alert(`Opening ${subject.subject} syllabus (demo link).`);
  };

  if (refreshing) {
    return (
      <button className="portal-link-btn" disabled>
        Link expired — fetching a new one…
      </button>
    );
  }

  return (
    <button className="portal-link-btn" onClick={handleOpen}>
      Open document
    </button>
  );
};

const Syllabus = () => {
  const student = getCurrentStudent();
  const record = getStudentRecord(student.name);
  const [, forceRender] = useState(0);

  useEffect(() => subscribeToStudentRecords(() => forceRender((n) => n + 1)), []);

  if (record.syllabus.length === 0) {
    return (
      <div className="portal-card">
        <p className="portal-empty">No syllabus has been published for your classes yet.</p>
      </div>
    );
  }

  return (
    <div>
      {record.syllabus.map((s) => (
        <div className="portal-card" key={s.subject}>
          <div className="portal-subject-header">
            <h3>{s.subject}</h3>
          </div>
          <p style={{ color: "var(--muted)", margin: "0 0 0.5rem" }}>{s.teacher}</p>

          <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: "0.75rem" }}>
            Last updated {s.updatedAt}
          </p>
          {s.type === "document" ? (
            <DocumentLink subject={s} />
          ) : (
            <p style={{ margin: 0, lineHeight: 1.7 }}>{s.content}</p>
          )}
        </div>
      ))}
    </div>
  );
};

export default Syllabus;
