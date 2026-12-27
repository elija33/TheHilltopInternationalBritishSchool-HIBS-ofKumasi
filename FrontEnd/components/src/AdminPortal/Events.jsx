import React, { useEffect, useState } from "react";
import {
  eventSubmissions,
  publishEventDirectly,
  approveEvent,
  rejectEvent,
  removeLiveEvent,
  subscribeToEventSubmissions,
  subscribeToEvents,
} from "./eventsStore";
import { admin } from "./mockData";

const emptyForm = { title: "", eventDate: "", timeLabel: "", location: "", description: "" };

const Events = () => {
  const [, forceRender] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(false);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectNote, setRejectNote] = useState("");
  const [rejectError, setRejectError] = useState("");

  useEffect(() => {
    const unsubA = subscribeToEventSubmissions(() => forceRender((n) => n + 1));
    const unsubB = subscribeToEvents(() => forceRender((n) => n + 1));
    return () => {
      unsubA();
      unsubB();
    };
  }, []);

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.eventDate || !form.timeLabel.trim()) {
      setError("Title, date and time are required.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await publishEventDirectly({ ...form, publishedBy: admin.name });
      setForm(emptyForm);
      setPublished(true);
    } catch (err) {
      setError(err.message || "Couldn't publish that event. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const pending = eventSubmissions.filter((s) => s.status === "PENDING");
  const live = eventSubmissions
    .filter((s) => s.status === "APPROVED")
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));

  const approve = async (s) => {
    try {
      await approveEvent(s.id, admin.name);
    } catch (err) {
      setError(err.message || "Couldn't save that approval.");
    }
  };

  const reject = async (s) => {
    const note = rejectNote.trim();
    if (!note) {
      setRejectError("Tell the sub admin why you're rejecting this before confirming.");
      return;
    }
    try {
      await rejectEvent(s.id, admin.name, note);
      setRejectingId(null);
      setRejectNote("");
      setRejectError("");
    } catch (err) {
      setRejectError(err.message || "Couldn't save that rejection.");
    }
  };

  const remove = async (id) => {
    try {
      await removeLiveEvent(id);
    } catch (err) {
      setError(err.message || "Couldn't remove that event.");
    }
  };

  return (
    <div>
      <form className="admin-section-card" onSubmit={handlePublish}>
        <h2>Add an event</h2>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1rem" }}>
          Published immediately — no approval step for admin-created events. Shows up on the
          homepage &ldquo;Upcoming events&rdquo; section and the public full calendar.
        </p>
        <div className="portal-field">
          <label htmlFor="event-title">Title</label>
          <input
            id="event-title"
            className="portal-select"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="event-date">Date</label>
          <input
            id="event-date"
            type="date"
            className="portal-select"
            value={form.eventDate}
            onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="event-time">Time (e.g. &ldquo;10:00 am&rdquo; or &ldquo;All day&rdquo;)</label>
          <input
            id="event-time"
            className="portal-select"
            value={form.timeLabel}
            onChange={(e) => setForm({ ...form, timeLabel: e.target.value })}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="event-location">Location (optional)</label>
          <input
            id="event-location"
            className="portal-select"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="event-description">Description (optional)</label>
          <textarea
            id="event-description"
            className="portal-select"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        {error && <p className="portal-notice">{error}</p>}
        <button type="submit" className="portal-link-btn" disabled={busy}>
          Publish event
        </button>
        {published && <p className="portal-success">Published to the homepage and calendar.</p>}
      </form>

      <div className="admin-section-card">
        <h2>Pending from Sub Admin</h2>
        {pending.length === 0 ? (
          <p className="portal-empty">No events are waiting for review.</p>
        ) : (
          pending.map((s) => (
            <div key={s.id} style={{ borderTop: "1px solid #eef1ee", padding: "1rem 0" }}>
              <h3 style={{ margin: "0 0 0.3rem" }}>{s.title}</h3>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--muted)" }}>
                {s.eventDate} &middot; {s.timeLabel}
                {s.location ? ` · ${s.location}` : ""}
              </p>
              <p style={{ margin: "0.3rem 0 0", fontSize: "0.85rem", color: "var(--muted)" }}>
                Submitted by {s.submittedBy} on {s.submittedAt}
              </p>

              {rejectingId === s.id ? (
                <div style={{ marginTop: "0.75rem" }}>
                  <label htmlFor={`reject-note-${s.id}`}>Reason for rejecting (required)</label>
                  <textarea
                    id={`reject-note-${s.id}`}
                    className="portal-select"
                    rows={2}
                    style={{ width: "100%" }}
                    value={rejectNote}
                    onChange={(e) => {
                      setRejectNote(e.target.value);
                      if (rejectError) setRejectError("");
                    }}
                  />
                  {rejectError && <p className="portal-notice">{rejectError}</p>}
                  <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.5rem" }}>
                    <button className="portal-link-btn" style={{ background: "#9a1c1c" }} onClick={() => reject(s)}>
                      Confirm reject
                    </button>
                    <button
                      className="portal-link-btn"
                      style={{ background: "#6b7280" }}
                      onClick={() => {
                        setRejectingId(null);
                        setRejectNote("");
                        setRejectError("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.75rem" }}>
                  <button className="portal-link-btn" onClick={() => approve(s)}>
                    Approve &amp; publish
                  </button>
                  <button
                    className="portal-link-btn"
                    style={{ background: "#9a1c1c" }}
                    onClick={() => {
                      setRejectingId(s.id);
                      setRejectNote("");
                      setRejectError("");
                    }}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="admin-section-card">
        <h2>Current live events</h2>
        {live.length === 0 ? (
          <p className="portal-empty">No events are currently live.</p>
        ) : (
          live.map((s) => (
            <div
              key={s.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "1px solid #eef1ee",
                padding: "0.85rem 0",
              }}
            >
              <div>
                <strong>{s.title}</strong>
                <p style={{ margin: "0.2rem 0 0", fontSize: "0.85rem", color: "var(--muted)" }}>
                  {s.eventDate} &middot; {s.timeLabel}
                  {s.location ? ` · ${s.location}` : ""}
                </p>
              </div>
              <button
                className="portal-link-btn"
                style={{ background: "#9a1c1c" }}
                onClick={() => remove(s.id)}
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Events;
