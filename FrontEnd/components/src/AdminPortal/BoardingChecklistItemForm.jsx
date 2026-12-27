import React, { useState } from "react";

const EMPTY = { label: "", qty: "", note: "", colorsText: "", buyAtSchool: false };

const toInitial = (item) =>
  item
    ? {
        label: item.label || "",
        qty: item.qty ? String(item.qty) : "",
        note: item.note || "",
        colorsText: (item.colors || []).join(", "),
        buyAtSchool: !!item.buyAtSchool,
      }
    : EMPTY;

// Shared "add item" / "edit item" form for the Admin Boarding Checklist
// page. onSubmit receives {label, qty, note, colors, buyAtSchool} ready to
// store — qty is dropped when blank (no "N×" prefix shown on the public
// page), colors is a trimmed array or undefined.
const BoardingChecklistItemForm = ({ initial, submitLabel, onSubmit, onCancel }) => {
  const [fields, setFields] = useState(() => toInitial(initial));
  const [error, setError] = useState("");

  const update = (key, value) => setFields((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fields.label.trim()) {
      setError("Item name is required.");
      return;
    }
    if (fields.qty && (!/^\d+$/.test(fields.qty.trim()) || Number(fields.qty) < 1)) {
      setError("Quantity must be a whole number, or left blank.");
      return;
    }
    setError("");
    const colors = fields.colorsText
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    try {
      await onSubmit({
        label: fields.label.trim(),
        qty: fields.qty ? Number(fields.qty) : undefined,
        note: fields.note.trim() || undefined,
        colors: colors.length > 0 ? colors : undefined,
        buyAtSchool: fields.buyAtSchool || undefined,
      });
    } catch {
      setError("Couldn't save — try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <div className="portal-field" style={{ flex: 2, minWidth: 180 }}>
          <label>Item name</label>
          <input value={fields.label} onChange={(e) => update("label", e.target.value)} placeholder="e.g. Suitcase" />
        </div>
        <div className="portal-field" style={{ width: 90 }}>
          <label>Qty</label>
          <input
            value={fields.qty}
            onChange={(e) => update("qty", e.target.value)}
            placeholder="optional"
            inputMode="numeric"
          />
        </div>
      </div>

      <div className="portal-field">
        <label>Note (optional)</label>
        <input value={fields.note} onChange={(e) => update("note", e.target.value)} placeholder="e.g. Must be valid for the term" />
      </div>

      <div className="portal-field">
        <label>
          Colour swatches <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional, comma-separated)</span>
        </label>
        <input
          value={fields.colorsText}
          onChange={(e) => update("colorsText", e.target.value)}
          placeholder="e.g. white, sea blue, brown"
        />
      </div>

      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 400 }}>
        <input type="checkbox" checked={fields.buyAtSchool} onChange={(e) => update("buyAtSchool", e.target.checked)} />
        Buy at school
      </label>

      {error && <p className="portal-notice">{error}</p>}

      <div style={{ display: "flex", gap: "0.6rem" }}>
        <button type="submit" className="portal-link-btn">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="portal-link-btn" style={{ background: "#6b7280" }} onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default BoardingChecklistItemForm;
