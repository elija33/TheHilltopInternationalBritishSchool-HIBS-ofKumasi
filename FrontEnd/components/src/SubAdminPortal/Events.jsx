import React, { useEffect, useState } from "react";
import {
  eventSubmissions,
  submitEventForApproval,
  cancelEventSubmission,
  subscribeToEventSubmissions,
} from "../AdminPortal/eventsStore";
import { getCurrentSubAdmin } from "./useCurrentSubAdmin";

const emptyForm = { title: "", eventDate: "", timeLabel: "", location: "", description: "" };

const Events = () => {
  const subAdmin = getCurrentSubAdmin();
  const [, forceRender] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => subscribeToEventSubmissions(() => forceRender((n) => n + 1)), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.eventDate || !form.timeLabel.trim()) {
      setError("Title, date and time are required.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await submitEventForApproval({ ...form, submittedBy: subAdmin ? subAdmin.name : "Sub Admin" });
      setForm(emptyForm);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Couldn't submit that event. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const myPending = eventSubmissions.filter(
    (s) => s.status === "PENDING" && s.submittedBy === (subAdmin ? subAdmin.name : "Sub Admin"),
  );

  const cancel = async (id) => {
    try {
      await cancelEventSubmission(id);
    } catch (err) {
      setError(err.message || "Couldn't cancel that submission.");
    }
  };

  return (
    <div>
      <form className="admin-section-card" onSubmit={handleSubmit}>
        <h2>Add an event</h2>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1rem" }}>
          Shows up on the homepage &ldquo;Upcoming events&rdquo; section and the public full
          calendar once the admin approves it.
        </p>
        <div className="portal-field">
          <label htmlFor="sa-event-title">Title</label>
          <input
            id="sa-event-title"
            className="portal-select"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="sa-event-date">Date</label>
          <input
            id="sa-event-date"
            type="date"
            className="portal-select"
            value={form.eventDate}
            onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="sa-event-time">Time (e.g. &ldquo;10:00 am&rdquo; or &ldquo;All day&rdquo;)</label>
          <input
            id="sa-event-time"
            className="portal-select"
            value={form.timeLabel}
            onChange={(e) => setForm({ ...form, timeLabel: e.target.value })}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="sa-event-location">Location (optional)</label>
          <input
            id="sa-event-location"
            className="portal-select"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="sa-event-description">Description (optional)</label>
          <textarea
            id="sa-event-description"
            className="portal-select"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        {error && <p className="portal-notice">{error}</p>}
        <button type="submit" className="portal-link-btn" disabled={busy}>
          Submit for approval
        </button>
        {submitted && <p className="portal-success">Submitted — waiting on admin approval.</p>}
      </form>

      {myPending.length > 0 && (
        <div className="admin-section-card">
          <h2>Your pending submissions</h2>
          {myPending.map((s) => (
            <div
              key={s.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                borderTop: "1px solid #eef1ee",
                padding: "0.85rem 0",
              }}
            >
              <div style={{ flex: 1 }}>
                <strong>{s.title}</strong>
                <span className="portal-badge status-late" style={{ marginLeft: "0.5rem" }}>
                  Pending admin approval
                </span>
                <p style={{ margin: "0.3rem 0 0", fontSize: "0.85rem", color: "var(--muted)" }}>
                  {s.eventDate} &middot; {s.timeLabel}
                  {s.location ? ` · ${s.location}` : ""}
                </p>
              </div>
              <button className="portal-link-btn" onClick={() => cancel(s.id)}>
                Cancel
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Events;
