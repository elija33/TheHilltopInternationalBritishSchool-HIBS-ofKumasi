import React, { useEffect, useRef, useState } from "react";
import { announcements, addAnnouncement, subscribeToAnnouncements } from "./announcementsStore";
import { compressImageFile } from "./imageUpload";
import { registerBeforeSessionEnd } from "../sessionTimeout/draftSave";

// Demonstrates the idle-timeout spec's "save unsaved drafts before logout"
// requirement — this composer is the clearest candidate for it in the admin
// portal, since typing a title/body and getting idle-logged-out mid-draft
// would otherwise lose it. Other in-progress admin forms can register the
// same way via registerBeforeSessionEnd.
const DRAFT_KEY = "hibs_announcement_draft";

const AUDIENCE_LABEL = {
  school: "Whole school",
  class: "One class",
  teachers: "Teachers only",
  parents_fees: "Parents (fees) — never shown to students",
  main_page: "Main page (public website)",
};

const MAIN_PAGE_CATEGORIES = ["Notice", "Admissions", "Academics", "Events", "General"];

// Shared by both Admin and Sub Admin — mutating the one module-level array
// (instead of local component state) means a post from either portal shows
// up for the other, and is what the public homepage and Teacher Portal read
// from when filtering by audience.
const Announcements = () => {
  const [, forceRender] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("school");
  const [className, setClassName] = useState("");
  const [category, setCategory] = useState(MAIN_PAGE_CATEGORIES[0]);
  const [pinned, setPinned] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const [image, setImage] = useState("");
  const [uploadedPreview, setUploadedPreview] = useState(null);
  const [imageError, setImageError] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const [restoredNotice, setRestoredNotice] = useState(false);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState("");

  const isMainPage = audience === "main_page";

  useEffect(() => subscribeToAnnouncements(() => forceRender((n) => n + 1)), []);

  // Restore a draft saved by the idle-timeout logout flow, once on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      setTitle(draft.title || "");
      setBody(draft.body || "");
      setAudience(draft.audience || "school");
      setClassName(draft.className || "");
      setCategory(draft.category || MAIN_PAGE_CATEGORIES[0]);
      setPinned(Boolean(draft.pinned));
      setUrgent(Boolean(draft.urgent));
      setUploadedPreview(draft.uploadedPreview || null);
      setRestoredNotice(true);
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Corrupt/unreadable draft — nothing to restore.
    }
  }, []);

  // Kept current every render so the beforeSessionEnd callback (registered
  // once below) always saves the latest values, not whatever was in scope
  // when it was registered.
  const formRef = useRef({});
  formRef.current = { title, body, audience, className, category, pinned, urgent, uploadedPreview };

  useEffect(
    () =>
      registerBeforeSessionEnd(() => {
        const draft = formRef.current;
        try {
          if (draft.title.trim() || draft.body.trim()) {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
          } else {
            localStorage.removeItem(DRAFT_KEY);
          }
        } catch {
          // Storage full/unavailable — logout proceeds regardless.
        }
      }),
    [],
  );

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError("");
    setImageBusy(true);
    try {
      const dataUrl = await compressImageFile(file);
      setUploadedPreview(dataUrl);
      setImage("");
    } catch (err) {
      setImageError(err.message);
      setUploadedPreview(null);
    } finally {
      setImageBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !body) return;
    const finalImage = uploadedPreview || image.trim();
    setPostError("");
    setPosting(true);
    try {
      await addAnnouncement({
        audience,
        class: audience === "class" ? className : undefined,
        category: isMainPage ? category : undefined,
        pinned: isMainPage ? pinned : undefined,
        urgent: isMainPage ? urgent : undefined,
        image: isMainPage && finalImage ? finalImage : null,
        title,
        body,
      });
      setTitle("");
      setBody("");
      setClassName("");
      setCategory(MAIN_PAGE_CATEGORIES[0]);
      setPinned(false);
      setUrgent(false);
      setImage("");
      setUploadedPreview(null);
      setImageError("");
      setRestoredNotice(false);
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
    } catch (err) {
      setPostError(err.message || "Couldn't post that announcement. Please try again.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div>
      <form className="admin-section-card" onSubmit={handleSubmit}>
        <h2>New announcement</h2>
        {restoredNotice && (
          <p className="portal-notice">
            Restored your unsaved draft from before you were signed out.
          </p>
        )}
        <div className="portal-field">
          <label htmlFor="ann-title">Title</label>
          <input id="ann-title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="portal-field">
          <label htmlFor="ann-audience">Audience</label>
          <select
            id="ann-audience"
            className="portal-select"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
          >
            <option value="school">Whole school</option>
            <option value="class">One class</option>
            <option value="teachers">Teachers only</option>
            <option value="parents_fees">Parents (fees) — never shown to students</option>
            <option value="main_page">Main page (public website)</option>
          </select>
        </div>
        {audience === "class" && (
          <div className="portal-field">
            <label htmlFor="ann-class">Class</label>
            <input
              id="ann-class"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g. JHS 2B"
            />
          </div>
        )}
        {isMainPage && (
          <>
            <div className="portal-field">
              <label htmlFor="ann-category">Category</label>
              <select
                id="ann-category"
                className="portal-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {MAIN_PAGE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="portal-field">
              <label htmlFor="ann-image-file">
                Image <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional — upload from your computer)</span>
              </label>
              <input id="ann-image-file" type="file" accept="image/*" onChange={handleImageFile} />
            </div>
            {imageBusy && <p className="portal-notice">Processing image…</p>}
            {uploadedPreview && (
              <img
                src={uploadedPreview}
                alt="Preview"
                style={{ width: "160px", height: "100px", objectFit: "cover", borderRadius: "8px", marginBottom: "0.75rem" }}
              />
            )}
            <div className="portal-field">
              <label htmlFor="ann-image">
                Or image URL{" "}
                <span style={{ fontWeight: 400, color: "var(--muted)" }}>
                  (used only if no file is uploaded; leave both blank for a placeholder)
                </span>
              </label>
              <input
                id="ann-image"
                value={image}
                onChange={(e) => {
                  setImage(e.target.value);
                  setUploadedPreview(null);
                  setImageError("");
                }}
                placeholder="https://…"
              />
            </div>
            {imageError && <p className="portal-notice">{imageError}</p>}
            <div className="portal-field" style={{ display: "flex", gap: "1.5rem" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 400 }}>
                <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
                Pin to top
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 400 }}>
                <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
                Show as urgent banner
              </label>
            </div>
          </>
        )}
        <div className="portal-field">
          <label htmlFor="ann-body">Message</label>
          <textarea
            id="ann-body"
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            style={{
              width: "100%",
              padding: "0.6rem 0.75rem",
              borderRadius: "6px",
              border: "1px solid #d7dcd7",
              fontFamily: "inherit",
              fontSize: "0.92rem",
              boxSizing: "border-box",
            }}
          />
        </div>
        {postError && <p className="portal-notice">{postError}</p>}
        <button type="submit" className="portal-link-btn" disabled={imageBusy || posting}>
          {posting ? "Posting…" : "Post announcement"}
        </button>
      </form>

      <div className="admin-section-card">
        <h2>All announcements</h2>
        {announcements.length === 0 ? (
          <p className="portal-empty">No announcements have been posted yet.</p>
        ) : (
          announcements.map((a) => (
            <div
              key={a.id}
              style={{
                display: "flex",
                gap: "0.85rem",
                borderTop: "1px solid #eef1ee",
                padding: "0.85rem 0",
              }}
            >
              {a.audience === "main_page" && (
                <img
                  src={a.image || ""}
                  alt=""
                  style={{
                    width: "72px",
                    height: "52px",
                    objectFit: "cover",
                    borderRadius: "6px",
                    flexShrink: 0,
                    background: a.image ? "#eef3ee" : "repeating-linear-gradient(45deg, #eef3ee, #eef3ee 6px, #f7faf7 6px, #f7faf7 12px)",
                    visibility: a.image ? "visible" : "hidden",
                  }}
                />
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="portal-subject-header">
                  <h3>{a.title}</h3>
                  <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>{a.date}</span>
                </div>
                <p style={{ margin: "0 0 0.3rem" }}>{a.body}</p>
                <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                  {AUDIENCE_LABEL[a.audience]}
                  {a.class ? ` — ${a.class}` : ""}
                  {a.category ? ` — ${a.category}` : ""}
                  {a.pinned ? " — Pinned" : ""}
                  {a.urgent ? " — Urgent banner" : ""}
                  {a.audience === "main_page" && !a.image ? " — No image (placeholder shown)" : ""}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Announcements;
