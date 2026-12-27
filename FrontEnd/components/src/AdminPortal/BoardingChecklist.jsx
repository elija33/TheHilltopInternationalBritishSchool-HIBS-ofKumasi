import React, { useState, useEffect } from "react";
import {
  boardingChecklistContent,
  addCategory,
  editCategory,
  deleteCategory,
  addItem,
  editItem,
  deleteItem,
  subscribeToBoardingChecklistContent,
} from "./boardingChecklistStore";
import BoardingChecklistItemForm from "./BoardingChecklistItemForm";

const GENDERS = [
  { key: "boys", label: "Boys" },
  { key: "girls", label: "Girls" },
];

const itemSummary = (item) => {
  const parts = [];
  if (item.qty) parts.push(`${item.qty}×`);
  parts.push(item.label);
  return parts.join(" ");
};

const BoardingChecklistAdmin = () => {
  const [gender, setGender] = useState("boys");
  const [, forceRender] = useState(0);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState({ icon: "", title: "" });
  const [editingCategoryKey, setEditingCategoryKey] = useState(null);
  const [categoryEdit, setCategoryEdit] = useState({ icon: "", title: "" });
  const [addingItemFor, setAddingItemFor] = useState(null);
  const [editingItem, setEditingItem] = useState(null); // { categoryKey, itemId }

  useEffect(() => subscribeToBoardingChecklistContent(() => forceRender((n) => n + 1)), []);

  const refresh = () => forceRender((n) => n + 1);
  const categories = boardingChecklistContent[gender];

  const submitNewCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.title.trim()) return;
    await addCategory(gender, { icon: newCategory.icon.trim() || "📦", title: newCategory.title.trim() });
    setNewCategory({ icon: "", title: "" });
    setAddingCategory(false);
    refresh();
  };

  const startEditCategory = (cat) => {
    setEditingCategoryKey(cat.key);
    setCategoryEdit({ icon: cat.icon, title: cat.title });
  };

  const submitEditCategory = async (e, key) => {
    e.preventDefault();
    if (!categoryEdit.title.trim()) return;
    await editCategory(gender, key, { icon: categoryEdit.icon.trim() || "📦", title: categoryEdit.title.trim() });
    setEditingCategoryKey(null);
    refresh();
  };

  const removeCategory = async (key) => {
    await deleteCategory(gender, key);
    refresh();
  };

  return (
    <div>
      <div className="admin-section-card">
        <h2>Boarding Facilities checklist</h2>
        <p style={{ color: "var(--muted)", fontSize: "0.88rem", margin: "0 0 1rem" }}>
          Categories and items shown here feed the public Boarding Facilities checklist
          directly — changes appear on that page as soon as they&rsquo;re saved.
        </p>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {GENDERS.map((g) => (
            <button
              key={g.key}
              type="button"
              className="portal-link-btn"
              style={gender === g.key ? {} : { background: "#6b7280" }}
              onClick={() => setGender(g.key)}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {categories.map((cat) => (
        <div className="admin-section-card" key={cat.key}>
          {editingCategoryKey === cat.key ? (
            <form onSubmit={(e) => submitEditCategory(e, cat.key)} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-end", flexWrap: "wrap" }}>
              <div className="portal-field" style={{ width: 70 }}>
                <label>Icon</label>
                <input value={categoryEdit.icon} onChange={(e) => setCategoryEdit((f) => ({ ...f, icon: e.target.value }))} />
              </div>
              <div className="portal-field" style={{ flex: 1, minWidth: 160 }}>
                <label>Category title</label>
                <input value={categoryEdit.title} onChange={(e) => setCategoryEdit((f) => ({ ...f, title: e.target.value }))} />
              </div>
              <button type="submit" className="portal-link-btn">Save</button>
              <button type="button" className="portal-link-btn" style={{ background: "#6b7280" }} onClick={() => setEditingCategoryKey(null)}>
                Cancel
              </button>
            </form>
          ) : (
            <div className="portal-subject-header">
              <h3>
                <span style={{ marginRight: "0.4rem" }}>{cat.icon}</span>
                {cat.title}
                <span style={{ marginLeft: "0.5rem", fontSize: "0.78rem", color: "var(--muted)" }}>
                  {cat.items.length} item{cat.items.length === 1 ? "" : "s"}
                </span>
              </h3>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button className="portal-link-btn" onClick={() => startEditCategory(cat)}>
                  Rename
                </button>
                <button
                  className="portal-link-btn"
                  style={{ background: "#9a1c1c" }}
                  onClick={() => {
                    if (window.confirm(`Delete "${cat.title}" and all its items?`)) removeCategory(cat.key);
                  }}
                >
                  Delete category
                </button>
              </div>
            </div>
          )}

          {cat.items.map((item) =>
            editingItem && editingItem.categoryKey === cat.key && editingItem.itemId === item.id ? (
              <div key={item.id} style={{ borderTop: "1px solid #eef1ee", paddingTop: "0.85rem", marginTop: "0.85rem" }}>
                <BoardingChecklistItemForm
                  initial={item}
                  submitLabel="Save item"
                  onCancel={() => setEditingItem(null)}
                  onSubmit={async (data) => {
                    await editItem(gender, cat.key, item.id, data);
                    setEditingItem(null);
                    refresh();
                  }}
                />
              </div>
            ) : (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  borderTop: "1px solid #eef1ee",
                  padding: "0.7rem 0",
                }}
              >
                <div style={{ flex: 1, fontSize: "0.9rem" }}>
                  <strong>{itemSummary(item)}</strong>
                  {item.buyAtSchool && (
                    <span className="portal-badge status-late" style={{ marginLeft: "0.5rem" }}>
                      Buy at school
                    </span>
                  )}
                  {item.note && <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{item.note}</div>}
                  {item.colors && (
                    <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>Colours: {item.colors.join(", ")}</div>
                  )}
                </div>
                <div style={{ display: "flex", gap: "0.4rem" }}>
                  <button className="portal-link-btn" onClick={() => setEditingItem({ categoryKey: cat.key, itemId: item.id })}>
                    Edit
                  </button>
                  <button
                    className="portal-link-btn"
                    style={{ background: "#9a1c1c" }}
                    onClick={async () => {
                      await deleteItem(gender, cat.key, item.id);
                      refresh();
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ),
          )}

          {addingItemFor === cat.key ? (
            <div style={{ borderTop: "1px solid #eef1ee", paddingTop: "0.85rem", marginTop: "0.85rem" }}>
              <BoardingChecklistItemForm
                submitLabel="Add item"
                onCancel={() => setAddingItemFor(null)}
                onSubmit={async (data) => {
                  await addItem(gender, cat.key, data);
                  refresh();
                }}
              />
            </div>
          ) : (
            <button
              className="portal-link-btn"
              style={{ marginTop: "0.85rem" }}
              onClick={() => setAddingItemFor(cat.key)}
            >
              + Add item
            </button>
          )}
        </div>
      ))}

      <div className="admin-section-card">
        {addingCategory ? (
          <form onSubmit={submitNewCategory} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-end", flexWrap: "wrap" }}>
            <div className="portal-field" style={{ width: 70 }}>
              <label>Icon</label>
              <input
                value={newCategory.icon}
                onChange={(e) => setNewCategory((f) => ({ ...f, icon: e.target.value }))}
                placeholder="🎒"
              />
            </div>
            <div className="portal-field" style={{ flex: 1, minWidth: 160 }}>
              <label>Category title</label>
              <input
                value={newCategory.title}
                onChange={(e) => setNewCategory((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Essentials"
              />
            </div>
            <button type="submit" className="portal-link-btn">
              Add category
            </button>
            <button
              type="button"
              className="portal-link-btn"
              style={{ background: "#6b7280" }}
              onClick={() => setAddingCategory(false)}
            >
              Cancel
            </button>
          </form>
        ) : (
          <button className="portal-link-btn" onClick={() => setAddingCategory(true)}>
            + Add category
          </button>
        )}
      </div>
    </div>
  );
};

export default BoardingChecklistAdmin;
