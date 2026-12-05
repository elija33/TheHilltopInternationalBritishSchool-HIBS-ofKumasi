import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./BoardingChecklist.css";
import { CHECKLIST_META, COLOR_SWATCH } from "./boardingChecklistData";
import {
  boardingChecklistContent,
  subscribeToBoardingChecklistContent,
} from "../AdminPortal/boardingChecklistStore";

const WHATSAPP_URL = "https://wa.me/233322299229";
const BOARDING_PHONE = "+233 (0) 32 229 9229";

const STORAGE_KEY = (gender) => `hibs_boarding_checklist_${gender}`;

const loadChecked = (gender) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(gender));
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to empty
  }
  return {};
};

const BASE_FILTERS = [
  { key: "all", label: "All items" },
  { key: "pending", label: "Still to pack" },
];
const BUY_FILTER = { key: "buy", label: "Buy at school" };

const ColorDots = ({ colors }) => (
  <span className="boardchk-color-dots">
    {colors.map((c, i) => (
      <span
        key={i}
        className="boardchk-color-dot"
        style={{ background: COLOR_SWATCH[c] || "#ccc" }}
        title={c}
      />
    ))}
  </span>
);

const BoardingChecklist = () => {
  const [gender, setGender] = useState("boys");
  const [checked, setChecked] = useState(() => loadChecked("boys"));
  const [filter, setFilter] = useState("all");
  const [, forceRender] = useState(0);

  useEffect(() => subscribeToBoardingChecklistContent(() => forceRender((n) => n + 1)), []);

  useEffect(() => {
    setChecked(loadChecked(gender));
    setFilter("all");
  }, [gender]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY(gender), JSON.stringify(checked));
  }, [checked, gender]);

  const categories = boardingChecklistContent[gender];
  const meta = CHECKLIST_META[gender];
  const hasBuyAtSchool = useMemo(
    () => categories.some((cat) => cat.items.some((item) => item.buyAtSchool)),
    [categories],
  );
  const filters = hasBuyAtSchool ? [...BASE_FILTERS, BUY_FILTER] : BASE_FILTERS;

  const { totalItems, checkedCount } = useMemo(() => {
    let total = 0;
    let done = 0;
    categories.forEach((cat) =>
      cat.items.forEach((item) => {
        total += 1;
        if (checked[item.id]) done += 1;
      }),
    );
    return { totalItems: total, checkedCount: done };
  }, [categories, checked]);

  const percent = totalItems === 0 ? 0 : Math.round((checkedCount / totalItems) * 100);

  const toggleItem = (id) => {
    setChecked((c) => ({ ...c, [id]: !c[id] }));
  };

  const resetChecklist = () => {
    setChecked({});
  };

  const visibleCategories = categories
    .map((cat) => {
      const items = cat.items.filter((item) => {
        if (filter === "pending") return !checked[item.id];
        if (filter === "buy") return !!item.buyAtSchool;
        return true;
      });
      return { ...cat, items };
    })
    .filter((cat) => cat.items.length > 0);

  const genderLabel = gender === "boys" ? "Boys" : "Girls";

  return (
    <div className="boardchk-page">
      <section className="boardchk-hero">
        <div className="hp-container boardchk-hero-grid">
          <div>
            <p className="boardchk-breadcrumb">
              <Link to="/">Home</Link> / <Link to="/housing-and-dining">Boarding</Link> /{" "}
              {genderLabel}&rsquo; Checklist
            </p>
            <p className="hp-section-eyebrow on-dark">Boarding House &middot; {genderLabel.toUpperCase()}</p>
            <h1>{genderLabel}&rsquo; boarding checklist</h1>
            <p className="boardchk-hero-sub">
              Everything your {gender === "boys" ? "son" : "daughter"} needs for the boarding
              house. Tick items off as you shop, or print the list to take with you.
            </p>

            <div className="boardchk-gender-toggle">
              <button
                type="button"
                className={gender === "boys" ? "active" : ""}
                onClick={() => setGender("boys")}
              >
                🧑 Boys
              </button>
              <button
                type="button"
                className={gender === "girls" ? "active" : ""}
                onClick={() => setGender("girls")}
              >
                👧 Girls
              </button>
            </div>
          </div>

          <div className="boardchk-hero-art">
            <span className="boardchk-float-badge top">&#10003; Bedding</span>
            <span className="boardchk-float-badge bottom">&#10003; {meta.secondBadge}</span>
            <span className="boardchk-suitcase" role="img" aria-label="Suitcase">
              🧳
            </span>
            <span className="boardchk-float-label">🏷️ Label everything</span>
          </div>
        </div>
      </section>

      <div className="hp-container">
        <div className="boardchk-progress-card">
          <div className="boardchk-progress-left">
            <div
              className="boardchk-progress-ring"
              style={{ background: `conic-gradient(var(--green) ${percent * 3.6}deg, #e9efe9 0deg)` }}
            >
              <span>{percent}%</span>
            </div>
            <div>
              <h2>Let&rsquo;s get packing</h2>
              <p>
                {checkedCount} of {totalItems} items ready
              </p>
            </div>
          </div>
          <div className="boardchk-progress-actions">
            <button type="button" className="boardchk-btn-outline" onClick={resetChecklist}>
              &#8635; Reset
            </button>
            <button type="button" className="boardchk-btn-primary" onClick={() => window.print()}>
              &#128438; Print list
            </button>
          </div>
          <div className="boardchk-progress-bar-wrap">
            <div className="boardchk-progress-bar" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <div className="boardchk-banner">
          <span className="boardchk-banner-icon">🏷️</span>
          <div>
            <h3>Label every item with your child&rsquo;s name</h3>
            <p>Use a permanent marker or embroidery, so lost items find their way back.</p>
          </div>
        </div>

        <div className="boardchk-filter-row">
          <span>Show:</span>
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              className={filter === f.key ? "active" : ""}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="boardchk-grid">
          {visibleCategories.map((cat) => {
            const catDone = cat.items.filter((item) => checked[item.id]).length;
            return (
              <div className="boardchk-card" key={cat.key}>
                <div className="boardchk-card-header">
                  <span className="boardchk-card-icon">{cat.icon}</span>
                  <h3>{cat.title}</h3>
                  <span className="boardchk-card-count">
                    {catDone} / {cat.items.length}
                  </span>
                </div>
                {cat.items.map((item) => (
                  <label className="boardchk-item" key={item.id}>
                    <input
                      type="checkbox"
                      checked={!!checked[item.id]}
                      onChange={() => toggleItem(item.id)}
                    />
                    <span className="boardchk-item-box" />
                    <span className="boardchk-item-body">
                      <span className="boardchk-item-label">
                        {item.qty ? <strong>{item.qty}&times; </strong> : null}
                        {item.label}
                        {item.buyAtSchool && <span className="boardchk-buy-tag">Buy at school</span>}
                      </span>
                      {item.note && <span className="boardchk-item-note">{item.note}</span>}
                      {item.colors && <ColorDots colors={item.colors} />}
                    </span>
                  </label>
                ))}
              </div>
            );
          })}
        </div>

        {meta.dressCode && (
          <div className="boardchk-dresscode">
            <div className="boardchk-dresscode-left">
              <p className="hp-section-eyebrow on-dark">{meta.dressCode.eyebrow}</p>
              <h2>{meta.dressCode.heading}</h2>
              <p>{meta.dressCode.sub}</p>
            </div>
            <div className="boardchk-dresscode-rules">
              {meta.dressCode.rules.map((rule) => (
                <div className="boardchk-dresscode-rule" key={rule.title}>
                  <span className={`boardchk-dresscode-icon ${rule.ok ? "ok" : "no"}`}>
                    {rule.ok ? "✓" : "✕"}
                  </span>
                  <div>
                    <h4>{rule.title}</h4>
                    <p>{rule.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <section className="boardchk-contact-section">
        <div className="hp-container boardchk-contact-grid">
          <div>
            <p className="hp-section-eyebrow">Questions?</p>
            <h2>Ask the boarding house</h2>
            <p>Not sure about an item, or where to buy it? Our boarding team is happy to help.</p>
          </div>
          <div className="boardchk-contact-cards">
            <a href={`tel:${BOARDING_PHONE.replace(/[^+\d]/g, "")}`} className="boardchk-contact-card">
              <span className="boardchk-contact-icon">📞</span>
              <span>
                <span className="boardchk-contact-label">Boarding house</span>
                <span className="boardchk-contact-value">{BOARDING_PHONE}</span>
              </span>
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="boardchk-contact-card">
              <span className="boardchk-contact-icon">💬</span>
              <span>
                <span className="boardchk-contact-label">Chat with us</span>
                <span className="boardchk-contact-value">WhatsApp the boarding house</span>
              </span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BoardingChecklist;
