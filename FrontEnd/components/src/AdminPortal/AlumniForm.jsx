import React, { useState } from "react";
import { compressImageFile } from "./imageUpload";

const EMPTY = {
  name: "",
  completionYear: "",
  bio: "",
};

// Shared by Admin and Sub Admin for both "add an alumnus/alumna" and
// "propose an edit" — onSubmit receives {name, completionYear, bio,
// photoDataUrl} and should throw if persisting fails (e.g. storage full),
// which this form surfaces as an inline error instead of losing the input.
const AlumniForm = ({ initial, submitLabel, onSubmit, onCancel }) => {
  const [fields, setFields] = useState(() => ({ ...EMPTY, ...initial }));
  const [preview, setPreview] = useState(initial?.photoDataUrl || null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const update = (key, value) => {
    setFields((f) => ({ ...f, [key]: value }));
    setDone(false);
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const dataUrl = await compressImageFile(file);
      setPreview(dataUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fields.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!/^\d{4}$/.test(fields.completionYear.trim())) {
      setError("Enter the completion year as a 4-digit year, e.g. 2018.");
      return;
    }
    setError("");
    try {
      await onSubmit({
        ...fields,
        name: fields.name.trim(),
        completionYear: fields.completionYear.trim(),
        bio: fields.bio.trim(),
        photoDataUrl: preview,
      });
    } catch {
      setError("Couldn't save — that photo may be too large, even after compression.");
      return;
    }
    setDone(true);
    if (!initial) {
      setFields(EMPTY);
      setPreview(null);
    }
  };

  return (
    <form className="admin-section-card" onSubmit={handleSubmit}>
      <div className="portal-field">
        <label htmlFor="alumni-name">Full name</label>
        <input id="alumni-name" value={fields.name} onChange={(e) => update("name", e.target.value)} />
      </div>

      <div className="portal-field">
        <label htmlFor="alumni-year">Year completed HIBS</label>
        <input
          id="alumni-year"
          value={fields.completionYear}
          onChange={(e) => update("completionYear", e.target.value)}
          placeholder="e.g. 2018"
          inputMode="numeric"
          maxLength={4}
        />
      </div>

      <div className="portal-field">
        <label htmlFor="alumni-bio">What they&rsquo;re doing now</label>
        <textarea
          id="alumni-bio"
          className="portal-select"
          rows={3}
          style={{ width: "100%", maxWidth: 480, fontFamily: "inherit" }}
          value={fields.bio}
          onChange={(e) => update("bio", e.target.value)}
          placeholder="e.g. Studying Medicine at the University of Ghana, Legon."
        />
      </div>

      <div className="portal-field">
        <label htmlFor="alumni-photo">
          Photo <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
        </label>
        <input id="alumni-photo" type="file" accept="image/*" onChange={handleFile} />
      </div>
      {busy && <p className="portal-notice">Processing image…</p>}
      {preview && (
        <img
          src={preview}
          alt="Preview"
          style={{ width: "90px", height: "90px", objectFit: "cover", borderRadius: "50%", marginBottom: "0.75rem" }}
        />
      )}
      {error && <p className="portal-notice">{error}</p>}
      <div style={{ display: "flex", gap: "0.6rem" }}>
        <button type="submit" className="portal-link-btn" disabled={busy}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="portal-link-btn" style={{ background: "#6b7280" }} onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      {done && <p className="portal-success">Saved.</p>}
    </form>
  );
};

export default AlumniForm;
