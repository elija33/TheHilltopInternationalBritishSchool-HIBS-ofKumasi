import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { fullName } from "../AdminPortal/teacherData";
import {
  syllabusSubmissions,
  addSyllabusSubmission,
  subscribeToSyllabusSubmissions,
} from "../AdminPortal/syllabusSubmissions";
import { prepareSyllabusPdf } from "./syllabusFile";

const STATUS_LABEL = {
  PENDING: "Awaiting headmaster approval.",
  APPROVED: "Approved — now visible to these students and their parents.",
  REJECTED: "Sent back by your headmaster — resubmit once corrected.",
};

const SyllabusCard = ({ subject, className, teacher }) => {
  const [mode, setMode] = useState("text");
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null); // { dataUrl, fileName, converted }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [, forceRender] = useState(0);

  useEffect(() => subscribeToSyllabusSubmissions(() => forceRender((n) => n + 1)), []);

  // Most recent submission for this exact subject+class — a rejected one
  // can always be superseded by submitting again, but one still awaiting a
  // decision blocks a second from piling up behind it.
  const submissionsForPair = syllabusSubmissions.filter(
    (s) => s.class === className && s.subject === subject,
  );
  const latest = submissionsForPair[submissionsForPair.length - 1];
  const blockedByPending = Boolean(latest && latest.status === "PENDING");

  const handleFile = async (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setError("");
    setBusy(true);
    try {
      const result = await prepareSyllabusPdf(picked);
      setFile(result);
    } catch (err) {
      setFile(null);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (mode === "text") {
      if (!content.trim()) {
        setError("Enter what this class will cover before submitting.");
        return;
      }
    } else if (!file) {
      setError("Upload a document before submitting.");
      return;
    }

    setError("");
    try {
      await addSyllabusSubmission({
        class: className,
        subject,
        teacherId: teacher.id,
        teacherName: fullName(teacher),
        contentType: mode,
        content: mode === "text" ? content.trim() : null,
        documentDataUrl: mode === "document" ? file.dataUrl : null,
        documentName: mode === "document" ? file.fileName : null,
      });
      forceRender((n) => n + 1);
    } catch {
      setError("Couldn't save — try again.");
    }
  };

  return (
    <form className="portal-card" onSubmit={handleSave}>
      <div className="portal-subject-header">
        <h3>
          {subject} &middot; {className}
        </h3>
        <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
          {latest && latest.status === "APPROVED" ? `Approved ${latest.decidedAt}` : "Not yet published"}
        </span>
      </div>

      {latest && (
        <p className={latest.status === "REJECTED" ? "portal-notice" : "portal-success"}>
          {STATUS_LABEL[latest.status]}
          {latest.status === "REJECTED" && latest.rejectionNote && ` — "${latest.rejectionNote}"`}
        </p>
      )}

      <div className="portal-toggle" style={{ marginBottom: "0.75rem" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <input
            type="radio"
            name={`syllabus-mode-${subject}-${className}`}
            checked={mode === "text"}
            disabled={blockedByPending}
            onChange={() => {
              setMode("text");
              setError("");
            }}
          />
          Write it here
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <input
            type="radio"
            name={`syllabus-mode-${subject}-${className}`}
            checked={mode === "document"}
            disabled={blockedByPending}
            onChange={() => {
              setMode("document");
              setError("");
            }}
          />
          Upload a document
        </label>
      </div>

      {mode === "text" ? (
        <textarea
          rows={5}
          value={content}
          placeholder="What will this class cover this term?"
          disabled={blockedByPending}
          onChange={(e) => {
            setContent(e.target.value);
            setError("");
          }}
          style={{
            width: "100%",
            padding: "0.75rem",
            borderRadius: "6px",
            border: "1px solid #d7dcd7",
            fontFamily: "inherit",
            fontSize: "0.92rem",
            boxSizing: "border-box",
          }}
        />
      ) : (
        <div>
          <input
            type="file"
            accept="application/pdf,image/*,.doc,.docx,.txt,.ppt,.pptx"
            disabled={blockedByPending || busy}
            onChange={handleFile}
          />
          <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "0.4rem 0 0" }}>
            PDFs are uploaded as-is. Any other file type (images, Word, PowerPoint…) is
            automatically converted to a PDF before it&rsquo;s submitted.
          </p>
          {busy && <p className="portal-notice">Preparing PDF…</p>}
          {file && !busy && (
            <p className="portal-success">
              Ready: {file.fileName}
              {file.converted ? " (converted to PDF)" : " (already a PDF)"}
            </p>
          )}
        </div>
      )}
      {error && <p className="portal-notice">{error}</p>}

      <p style={{ fontSize: "0.8rem", color: "var(--muted)", margin: "0.5rem 0 0" }}>
        Submitting sends this to your headmaster for approval. Once submitted it can&rsquo;t
        be changed — if something needs fixing, your headmaster can send it back to you to
        resubmit.
      </p>

      <button
        type="submit"
        className="portal-link-btn"
        style={{ marginTop: "0.75rem" }}
        disabled={blockedByPending || busy}
      >
        {blockedByPending ? "Awaiting approval" : "Save syllabus"}
      </button>
    </form>
  );
};

const Syllabus = () => {
  const { teacher } = useOutletContext();
  const pairs = teacher.subjectAssignments.flatMap((a) =>
    a.classes.map((c) => ({ subject: a.subject, class: c })),
  );

  if (pairs.length === 0) {
    return (
      <div className="portal-card">
        <p className="portal-empty">
          Syllabus management applies to a subject teacher&rsquo;s own subject + class
          pairs, and you don&rsquo;t currently have any.
        </p>
      </div>
    );
  }

  return (
    <div>
      {pairs.map((p) => (
        <SyllabusCard key={`${p.subject}-${p.class}`} subject={p.subject} className={p.class} teacher={teacher} />
      ))}
    </div>
  );
};

export default Syllabus;
