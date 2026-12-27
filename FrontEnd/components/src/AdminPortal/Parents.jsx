import React, { useEffect, useState } from "react";
import { parents, addParent, subscribeToParents, students, subscribeToStudents } from "./mockData";

// Merges the explicit Parents list (name/email/phone entered on this page)
// with every active student's father/mother name, so a student created from
// the New Student wizard shows up here — under their parent's contact info
// if that parent already exists, grouped with any siblings, or as a
// contact-less row (father/mother name only, from the wizard) if not.
const buildDisplayParents = (explicitParents, activeStudents) => {
  const byName = new Map();

  explicitParents.forEach((p) => {
    byName.set(p.name, {
      name: p.name,
      email: p.email,
      phone: p.phone,
      children: new Set(p.children || []),
    });
  });

  activeStudents.forEach((student) => {
    [
      { name: student.fatherName, phone: student.fatherPhone, email: student.fatherEmail },
      { name: student.motherName, phone: student.motherPhone, email: student.motherEmail },
    ]
      .filter((guardian) => guardian.name)
      .forEach((guardian) => {
        if (!byName.has(guardian.name)) {
          byName.set(guardian.name, { name: guardian.name, email: "", phone: "", children: new Set() });
        }
        const entry = byName.get(guardian.name);
        entry.email = entry.email || guardian.email || "";
        entry.phone = entry.phone || guardian.phone || "";
        entry.children.add(student.name);
      });
  });

  return Array.from(byName.values()).map((p) => ({ ...p, children: Array.from(p.children) }));
};

const Parents = () => {
  const [, forceRender] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [childNames, setChildNames] = useState([]);
  const [added, setAdded] = useState(false);

  useEffect(() => subscribeToParents(() => forceRender((n) => n + 1)), []);
  useEffect(() => subscribeToStudents(() => forceRender((n) => n + 1)), []);

  const activeStudents = students.filter((s) => s.status === "active");
  const displayParents = buildDisplayParents(parents, activeStudents);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email) return;
    await addParent({ name, email, phone, children: childNames });
    setName("");
    setEmail("");
    setPhone("");
    setChildNames([]);
    setAdded(true);
    forceRender((n) => n + 1);
  };

  return (
    <div>
      <form className="admin-section-card" onSubmit={handleSubmit}>
        <h2>New Parent</h2>
        <div className="portal-field">
          <label htmlFor="parent-name">Full name</label>
          <input
            id="parent-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setAdded(false);
            }}
            placeholder="e.g. Mrs. Abena Darko"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="parent-email">Email</label>
          <input
            id="parent-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setAdded(false);
            }}
            placeholder="parent@gmail.com"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="parent-phone">
            Phone <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
          </label>
          <input
            id="parent-phone"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setAdded(false);
            }}
            placeholder="024 123 4567"
          />
        </div>
        <div className="portal-field">
          <label>
            Child(ren) <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
          </label>
          {activeStudents.length === 0 ? (
            <p style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
              No students yet — add one from the New Student page.
            </p>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.4rem",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                padding: "0.6rem",
              }}
            >
              {activeStudents.map((s) => (
                <label
                  key={s.id || s.name}
                  style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 400 }}
                >
                  <input
                    type="checkbox"
                    checked={childNames.includes(s.name)}
                    onChange={(e) => {
                      setChildNames((prev) =>
                        e.target.checked ? [...prev, s.name] : prev.filter((n) => n !== s.name),
                      );
                      setAdded(false);
                    }}
                  />
                  {s.name} ({s.id || "no ID"}) — {s.class}
                </label>
              ))}
            </div>
          )}
        </div>
        <button type="submit" className="portal-link-btn">
          Add parent
        </button>
        {added && <p className="portal-success">Parent added.</p>}
      </form>

      <div className="admin-section-card">
        <h2>Existing Parents</h2>
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Parent Name</th>
                <th>Parent Email</th>
                <th>Parent Phone Number</th>
                <th>Child(ren)</th>
              </tr>
            </thead>
            <tbody>
              {displayParents.map((p) => (
                <tr key={p.name}>
                  <td>{p.name}</td>
                  <td>{p.email || "—"}</td>
                  <td>{p.phone || "—"}</td>
                  <td>{p.children.length > 0 ? p.children.join(", ") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Parents;
