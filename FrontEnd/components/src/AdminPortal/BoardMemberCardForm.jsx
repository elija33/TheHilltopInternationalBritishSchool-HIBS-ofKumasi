import React, { useState } from "react";
import { TIER_LIST, TIER_LABELS } from "./boardMembers";
import { compressImageFile } from "./imageUpload";

const EMPTY = { name: "", tier: "member", roleOrBadge: "", credentials: "", bio: "" };

const ROLE_LABEL = {
  leadership: "Role / title",
  director: "Role / title (optional — shows as \"Director\" if left blank)",
  member: "Badge (optional — shows as \"Board Member\" if left blank)",
};
const ROLE_PLACEHOLDER = {
  leadership: "e.g. Chairman · Executive Director",
  director: "e.g. Director",
  member: "e.g. Board Secretary",
};

// Shared by Admin and Sub Admin for both "add a new card" and "propose an
// edit" — onSubmit receives {name, tier, roleOrBadge, credentials, bio,
// photoDataUrl} and should throw if persisting fails (e.g. storage full),
// which this form surfaces as an inline error instead of losing the input.
const BoardMemberCardForm = ({ initial, submitLabel, onSubmit, onCancel }) => {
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
    setError("");
    try {
      await onSubmit({ ...fields, photoDataUrl: preview });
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
        <label htmlFor="bod-name">Full name</label>
        <input id="bod-name" value={fields.name} onChange={(e) => update("name", e.target.value)} />
      </div>
      <div className="portal-field">
        <label htmlFor="bod-tier">Section</label>
        <select
          id="bod-tier"
          className="portal-select"
          value={fields.tier}
          onChange={(e) => update("tier", e.target.value)}
        >
          {TIER_LIST.map((t) => (
            <option key={t} value={t}>
              {TIER_LABELS[t]}
            </option>
          ))}
        </select>
      </div>
      <div className="portal-field">
        <label htmlFor="bod-role">{ROLE_LABEL[fields.tier]}</label>
        <input
          id="bod-role"
          value={fields.roleOrBadge}
          onChange={(e) => update("roleOrBadge", e.target.value)}
          placeholder={ROLE_PLACEHOLDER[fields.tier]}
        />
      </div>
      <div className="portal-field">
        <label htmlFor="bod-credentials">
          Credentials <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
        </label>
        <input
          id="bod-credentials"
          value={fields.credentials}
          onChange={(e) => update("credentials", e.target.value)}
          placeholder="e.g. PhD"
        />
      </div>
      <div className="portal-field">
        <label htmlFor="bod-bio">
          Bio <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
        </label>
        <textarea
          id="bod-bio"
          className="portal-select"
          rows={3}
          style={{ width: "100%" }}
          value={fields.bio}
          onChange={(e) => update("bio", e.target.value)}
        />
      </div>
      <div className="portal-field">
        <label htmlFor="bod-photo">
          Photo <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
        </label>
        <input id="bod-photo" type="file" accept="image/*" onChange={handleFile} />
      </div>
      {busy && <p className="portal-notice">Processing image…</p>}
      {preview && (
        <img
          src={preview}
          alt="Preview"
          style={{
            width: "90px",
            height: "90px",
            objectFit: "cover",
            objectPosition: "center top",
            borderRadius: "50%",
            marginBottom: "0.75rem",
          }}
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

export default BoardMemberCardForm;
